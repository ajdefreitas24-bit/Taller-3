import { randomUUID } from "node:crypto";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request = require("supertest");
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/prisma/prisma.service";
import { DetectedProperty } from "../src/samples/domain/enums/detected-property.enum";
import { SampleStatus } from "../src/samples/domain/enums/sample-status.enum";
import { Sector } from "../src/samples/domain/enums/sector.enum";
import {
  CreateSampleInput,
  SampleRecord,
  UpdateSampleInput,
} from "../src/samples/sample.types";
import { SamplesRepository } from "../src/samples/samples.repository";

/**
 * Pruebas de integración HTTP para los endpoints REST y sus validaciones.
 */
describe("API REST y GraphQL (e2e)", () => {
  let app: INestApplication;
  let existingSample: SampleRecord;
  const sampleRecords = new Map<string, SampleRecord>();
  const missingId = "sample-does-not-exist";

  /**
   * Crea un registro de muestra para usarlo como dato inicial de las pruebas.
   *
   * @param id Identificador asignado al registro.
   * @returns Registro persistido simulado.
   */
  function makeSampleRecord(id: string): SampleRecord {
    const now = new Date("2026-01-15T00:00:00.000Z");

    return {
      id,
      title: "Muestra de integración",
      description: "Muestra creada para probar la API HTTP.",
      status: SampleStatus.Cataloged,
      properties: [DetectedProperty.Crystalline],
      collectedAt: now,
      sector: Sector.NorthernCrater,
      createdAt: now,
      updatedAt: now,
    };
  }

  /**
   * Configura un repositorio en memoria para probar el flujo HTTP sin SQLite.
   */
  const repository = {
    async getAll(): Promise<SampleRecord[]> {
      return [...sampleRecords.values()];
    },

    async getById(id: string): Promise<SampleRecord | null> {
      return sampleRecords.get(id) ?? null;
    },

    async create(input: CreateSampleInput): Promise<SampleRecord> {
      const now = new Date();
      const record: SampleRecord = {
        id: randomUUID(),
        ...input,
        properties: [...input.properties],
        collectedAt: new Date(input.collectedAt),
        createdAt: now,
        updatedAt: now,
      };

      sampleRecords.set(record.id, record);
      return record;
    },

    async update(id: string, input: UpdateSampleInput): Promise<SampleRecord> {
      const current = sampleRecords.get(id);

      if (!current) {
        throw new Error(`No existe la muestra ${id}`);
      }

      const updated: SampleRecord = {
        ...current,
        ...input,
        properties: input.properties ?? current.properties,
        collectedAt:
          input.collectedAt === undefined
            ? current.collectedAt
            : new Date(input.collectedAt),
        updatedAt: new Date(),
      };

      sampleRecords.set(id, updated);
      return updated;
    },

    async delete(id: string): Promise<void> {
      sampleRecords.delete(id);
    },
  };

  /**
   * Genera un cuerpo válido para crear una muestra mediante HTTP.
   *
   * @returns Cuerpo JSON aceptado por CreateSampleDto.
   */
  function createSamplePayload(): Record<string, unknown> {
    return {
      title: "Muestra de integración",
      description: "Muestra creada durante una prueba HTTP.",
      status: SampleStatus.Scanning,
      detectedProperties: [DetectedProperty.Organic],
      collectedAt: "2026-10-10T12:00:00.000Z",
      sector: Sector.AbyssalZone,
    };
  }

  /**
   * Reinicia los datos simulados antes de cada caso.
   */
  function resetSampleRecords(): void {
    sampleRecords.clear();
    existingSample = makeSampleRecord("sample-1");
    sampleRecords.set(existingSample.id, existingSample);
    sampleRecords.set("sample-2", makeSampleRecord("sample-2"));
  }

  /**
   * Ejecuta una operación contra una muestra inexistente y espera un 404.
   *
   * @param method Método HTTP que se probará.
   */
  async function expectMissingSample(
    method: "get" | "patch" | "delete",
  ): Promise<void> {
    const url = `/samples/${missingId}`;

    if (method === "get") {
      await request(app.getHttpServer()).get(url).expect(404);
      return;
    }

    if (method === "patch") {
      await request(app.getHttpServer())
        .patch(url)
        .send({ title: "No existe" })
        .expect(404);
      return;
    }

    await request(app.getHttpServer()).delete(url).expect(404);
  }

  beforeAll(async () => {
    const testingModule: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(SamplesRepository)
      .useValue(repository)
      .overrideProvider(PrismaService)
      .useValue({})
      .compile();

    app = testingModule.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();
  });

  beforeEach(() => {
    resetSampleRecords();
  });

  afterAll(async () => {
    await app.close();
  });

  it("responde correctamente al health check", async () => {
    await request(app.getHttpServer())
      .get("/health")
      .expect(200)
      .expect({ status: "ok" });
  });

  it("obtiene todas las muestras y una muestra por ID", async () => {
    const allSamplesResponse = await request(app.getHttpServer())
      .get("/samples")
      .expect(200);
    const sampleResponse = await request(app.getHttpServer())
      .get(`/samples/${existingSample.id}`)
      .expect(200);

    expect(allSamplesResponse.body).toHaveLength(2);
    expect(sampleResponse.body.id).toBe(existingSample.id);
    expect(sampleResponse.body.detectedProperties).toEqual([
      DetectedProperty.Crystalline,
    ]);
  });

  it("crea una muestra y transforma la fecha a una fecha válida", async () => {
    const payload = createSamplePayload();
    const response = await request(app.getHttpServer())
      .post("/samples")
      .send(payload)
      .expect(201);

    expect(response.body.id).toEqual(expect.any(String));
    expect(response.body.title).toBe(payload.title);
    expect(response.body.detectedProperties).toEqual(
      payload.detectedProperties,
    );
    expect(response.body.collectedAt).toBe(payload.collectedAt);
    expect(response.body.createdAt).toBeUndefined();
  });

  it("consulta desde GraphQL una muestra creada mediante REST", async () => {
    const restResponse = await request(app.getHttpServer())
      .post("/samples")
      .send(createSamplePayload())
      .expect(201);
    const graphqlResponse = await request(app.getHttpServer())
      .post("/graphql")
      .send({
        query: `
          query SampleById($id: ID!) {
            sample(id: $id) {
              id
              titulo
              estado
              propiedades
              sector
            }
          }
        `,
        variables: { id: restResponse.body.id },
      })
      .expect(200);

    expect(graphqlResponse.body.errors).toBeUndefined();
    expect(graphqlResponse.body.data.sample).toEqual({
      id: restResponse.body.id,
      titulo: "Muestra de integración",
      estado: "Scanning",
      propiedades: ["Organic"],
      sector: "ZONA_ABISAL",
    });
  });

  it("crea, actualiza y elimina por GraphQL y refleja los cambios en REST", async () => {
    const createResponse = await request(app.getHttpServer())
      .post("/graphql")
      .send({
        query: `
          mutation CreateSample($input: CreateSampleInput!) {
            createSample(input: $input) {
              id
              titulo
            }
          }
        `,
        variables: {
          input: {
            titulo: "Muestra creada por GraphQL",
            descripcion: "Prueba de persistencia compartida.",
            estado: "Scanning",
            propiedades: ["Organic"],
            fechaRecoleccion: "2026-10-10T12:00:00.000Z",
            sector: "ZONA_ABISAL",
          },
        },
      })
      .expect(200);

    expect(createResponse.body.errors).toBeUndefined();
    const createdSample = createResponse.body.data.createSample;
    const restReadResponse = await request(app.getHttpServer())
      .get(`/samples/${createdSample.id}`)
      .expect(200);

    expect(restReadResponse.body.title).toBe("Muestra creada por GraphQL");
    expect(restReadResponse.body.sector).toBe(Sector.AbyssalZone);

    const updateResponse = await request(app.getHttpServer())
      .post("/graphql")
      .send({
        query: `
          mutation UpdateSample($id: ID!, $input: UpdateSampleInput!) {
            updateSample(id: $id, input: $input) {
              id
              titulo
              estado
            }
          }
        `,
        variables: {
          id: createdSample.id,
          input: {
            titulo: "Muestra actualizada por GraphQL",
            estado: "Cataloged",
          },
        },
      })
      .expect(200);

    expect(updateResponse.body.errors).toBeUndefined();
    expect(updateResponse.body.data.updateSample).toMatchObject({
      titulo: "Muestra actualizada por GraphQL",
      estado: "Cataloged",
    });
    const updatedRestResponse = await request(app.getHttpServer())
      .get(`/samples/${createdSample.id}`)
      .expect(200);
    expect(updatedRestResponse.body.title).toBe(
      "Muestra actualizada por GraphQL",
    );
    expect(updatedRestResponse.body.status).toBe(SampleStatus.Cataloged);

    const deleteResponse = await request(app.getHttpServer())
      .post("/graphql")
      .send({
        query: `
          mutation DeleteSample($id: ID!) {
            deleteSample(id: $id)
          }
        `,
        variables: { id: createdSample.id },
      })
      .expect(200);

    expect(deleteResponse.body.errors).toBeUndefined();
    expect(deleteResponse.body.data.deleteSample).toBe(true);
    await request(app.getHttpServer())
      .get(`/samples/${createdSample.id}`)
      .expect(404);
  });

  it("actualiza parcialmente una muestra y conserva los demás campos", async () => {
    const response = await request(app.getHttpServer())
      .patch(`/samples/${existingSample.id}`)
      .send({ title: "Título actualizado por HTTP" })
      .expect(200);

    expect(response.body.title).toBe("Título actualizado por HTTP");
    expect(response.body.description).toBe(existingSample.description);
    expect(response.body.detectedProperties).toEqual(existingSample.properties);
  });

  it("elimina una muestra y responde con estado 204", async () => {
    const createdResponse = await request(app.getHttpServer())
      .post("/samples")
      .send(createSamplePayload())
      .expect(201);

    await request(app.getHttpServer())
      .delete(`/samples/${createdResponse.body.id}`)
      .expect(204);
    await request(app.getHttpServer())
      .get(`/samples/${createdResponse.body.id}`)
      .expect(404);
  });

  it("responde 404 al consultar una muestra inexistente", async () => {
    await expectMissingSample("get");
  });

  it("responde 404 al editar una muestra inexistente", async () => {
    await expectMissingSample("patch");
  });

  it("responde 404 al eliminar una muestra inexistente", async () => {
    await expectMissingSample("delete");
  });

  it("rechaza campos obligatorios ausentes", async () => {
    await request(app.getHttpServer())
      .post("/samples")
      .send({ title: "Muestra incompleta" })
      .expect(400);
  });

  it.each([
    ["status", "NoEsUnEstado"],
    ["sector", "Sector Desconocido"],
    ["detectedProperties", ["Propiedad Desconocida"]],
  ])("rechaza valores no permitidos en el enum %s", async (field, value) => {
    await request(app.getHttpServer())
      .post("/samples")
      .send({ ...createSamplePayload(), [field]: value })
      .expect(400);
  });

  it("rechaza una fecha de recolección inválida", async () => {
    await request(app.getHttpServer())
      .post("/samples")
      .send({ ...createSamplePayload(), collectedAt: "fecha-inválida" })
      .expect(400);
  });

  it("rechaza propiedades desconocidas por la configuración whitelist", async () => {
    await request(app.getHttpServer())
      .post("/samples")
      .send({ ...createSamplePayload(), unexpectedField: true })
      .expect(400);
  });
});
