import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request = require('supertest');
import { AppModule } from '../src/app.module';
import { Sample } from '../src/samples/domain/entities/sample.entity';
import { DetectedProperty } from '../src/samples/domain/enums/detected-property.enum';
import { SampleStatus } from '../src/samples/domain/enums/sample-status.enum';
import { Sector } from '../src/samples/domain/enums/sector.enum';

/**
 * Pruebas de integración HTTP para los endpoints REST de muestras.
 */
describe('SamplesController (e2e)', () => {
  let app: INestApplication;
  let existingSample: Sample;
  const missingId = '00000000-0000-4000-8000-000000000000';

  /**
   * Genera un cuerpo válido para crear una muestra mediante HTTP.
   *
   * @returns Objeto JSON aceptado por CreateSampleDto.
   */
  function createSamplePayload(): Record<string, unknown> {
    return {
      title: 'Muestra de integración',
      description: 'Muestra creada durante una prueba HTTP.',
      status: SampleStatus.Scanning,
      detectedProperties: [DetectedProperty.Organic],
      collectedAt: '2026-10-10T12:00:00.000Z',
      sector: Sector.AbyssalZone,
    };
  }

  /**
   * Ejecuta una operación contra una muestra inexistente y espera un 404.
   *
   * @param method Método HTTP que se probará.
   */
  async function expectMissingSample(
    method: 'get' | 'patch' | 'delete',
  ): Promise<void> {
    const url = `/samples/${missingId}`;

    if (method === 'get') {
      await request(app.getHttpServer()).get(url).expect(404);
      return;
    }

    if (method === 'patch') {
      await request(app.getHttpServer())
        .patch(url)
        .send({ title: 'No existe' })
        .expect(404);
      return;
    }

    await request(app.getHttpServer()).delete(url).expect(404);
  }

  beforeAll(async () => {
    const testingModule: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = testingModule.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();

    const response = await request(app.getHttpServer())
      .get('/samples')
      .expect(200);
    existingSample = response.body[0] as Sample;
  });

  afterAll(async () => {
    await app.close();
  });

  it('obtiene todas las muestras y una muestra por ID', async () => {
    const allSamplesResponse = await request(app.getHttpServer())
      .get('/samples')
      .expect(200);
    const sampleResponse = await request(app.getHttpServer())
      .get(`/samples/${existingSample.id}`)
      .expect(200);

    expect(allSamplesResponse.body).toHaveLength(2);
    expect(sampleResponse.body.id).toBe(existingSample.id);
  });

  it('crea una muestra y transforma la fecha a una fecha válida', async () => {
    const payload = createSamplePayload();
    const response = await request(app.getHttpServer())
      .post('/samples')
      .send(payload)
      .expect(201);

    expect(response.body.id).toEqual(expect.any(String));
    expect(response.body.title).toBe(payload.title);
    expect(response.body.collectedAt).toBe(payload.collectedAt);
  });

  it('actualiza parcialmente una muestra y conserva los demás campos', async () => {
    const response = await request(app.getHttpServer())
      .patch(`/samples/${existingSample.id}`)
      .send({ title: 'Título actualizado por HTTP' })
      .expect(200);

    expect(response.body.title).toBe('Título actualizado por HTTP');
    expect(response.body.description).toBe(existingSample.description);
  });

  it('elimina una muestra y responde con estado 204', async () => {
    const createdResponse = await request(app.getHttpServer())
      .post('/samples')
      .send(createSamplePayload())
      .expect(201);

    await request(app.getHttpServer())
      .delete(`/samples/${createdResponse.body.id}`)
      .expect(204);
    await request(app.getHttpServer())
      .get(`/samples/${createdResponse.body.id}`)
      .expect(404);
  });

  it('responde 404 al consultar una muestra inexistente', async () => {
    await expectMissingSample('get');
  });

  it('responde 404 al editar una muestra inexistente', async () => {
    await expectMissingSample('patch');
  });

  it('responde 404 al eliminar una muestra inexistente', async () => {
    await expectMissingSample('delete');
  });

  it('rechaza campos obligatorios ausentes', async () => {
    await request(app.getHttpServer())
      .post('/samples')
      .send({ title: 'Muestra incompleta' })
      .expect(400);
  });

  it.each([
    ['status', 'NoEsUnEstado'],
    ['sector', 'Sector Desconocido'],
    ['detectedProperties', ['Propiedad Desconocida']],
  ])('rechaza valores no permitidos en el enum %s', async (field, value) => {
    await request(app.getHttpServer())
      .post('/samples')
      .send({ ...createSamplePayload(), [field]: value })
      .expect(400);
  });

  it('rechaza una fecha de recolección inválida', async () => {
    await request(app.getHttpServer())
      .post('/samples')
      .send({ ...createSamplePayload(), collectedAt: 'fecha-inválida' })
      .expect(400);
  });

  it('rechaza propiedades desconocidas por la configuración whitelist', async () => {
    await request(app.getHttpServer())
      .post('/samples')
      .send({ ...createSamplePayload(), unexpectedField: true })
      .expect(400);
  });
});
