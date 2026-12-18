import { BadRequestException, NotFoundException } from "@nestjs/common";
import {
  CreateSampleInput,
  SampleRecord,
  UpdateSampleInput,
} from "./sample.types";
import { SamplesService } from "./samples.service";
import { DetectedProperty } from "./domain/enums/detected-property.enum";
import { SampleStatus } from "./domain/enums/sample-status.enum";
import { Sector } from "./domain/enums/sector.enum";

/**
 * Pruebas unitarias de las reglas de aplicación del servicio de muestras.
 */
describe("SamplesService", () => {
  const sample: SampleRecord = {
    id: "sample-1",
    title: "Muestra de prueba",
    description: "Descripción de la muestra de prueba.",
    status: SampleStatus.Cataloged,
    properties: [DetectedProperty.Crystalline],
    collectedAt: new Date("2026-01-15T00:00:00.000Z"),
    sector: Sector.NorthernCrater,
    createdAt: new Date("2026-01-15T00:00:00.000Z"),
    updatedAt: new Date("2026-01-15T00:00:00.000Z"),
  };

  const repository = {
    getAll: jest.fn<Promise<SampleRecord[]>, []>(),
    getById: jest.fn<Promise<SampleRecord | null>, [string]>(),
    create: jest.fn<Promise<SampleRecord>, [CreateSampleInput]>(),
    update: jest.fn<Promise<SampleRecord>, [string, UpdateSampleInput]>(),
    delete: jest.fn<Promise<void>, [string]>(),
  };

  let samplesService: SamplesService;

  beforeEach(() => {
    jest.clearAllMocks();
    samplesService = new SamplesService(repository);
    repository.getAll.mockResolvedValue([sample]);
    repository.getById.mockResolvedValue(sample);
    repository.create.mockResolvedValue(sample);
    repository.update.mockResolvedValue(sample);
    repository.delete.mockResolvedValue();
  });

  it("lista todas las muestras mediante el repositorio", async () => {
    await expect(samplesService.getAll()).resolves.toEqual([sample]);
    expect(repository.getAll).toHaveBeenCalledTimes(1);
  });

  it("busca una muestra existente por su identificador", async () => {
    await expect(samplesService.getById(sample.id)).resolves.toBe(sample);
  });

  it("lanza NotFoundException si no existe el identificador buscado", async () => {
    repository.getById.mockResolvedValue(null);

    await expect(samplesService.getById("inexistente")).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it("normaliza el título, deduplica propiedades y conserva la fecha al crear", async () => {
    const collectedAt = "2026-01-15T00:00:00.000Z";
    const input: CreateSampleInput = {
      title: "  Muestra de prueba  ",
      description: "Descripción de la muestra de prueba.",
      status: SampleStatus.Scanning,
      properties: [DetectedProperty.Organic, DetectedProperty.Organic],
      collectedAt,
      sector: Sector.AbyssalZone,
    };

    await expect(samplesService.create(input)).resolves.toBe(sample);
    expect(repository.create).toHaveBeenCalledWith({
      ...input,
      title: "Muestra de prueba",
      properties: [DetectedProperty.Organic],
      collectedAt: new Date(collectedAt),
    });
  });

  it("actualiza una muestra existente con los campos parciales indicados", async () => {
    const input: UpdateSampleInput = { title: "Nuevo título" };

    await expect(samplesService.update(sample.id, input)).resolves.toBe(sample);
    expect(repository.update).toHaveBeenCalledWith(sample.id, input);
  });

  it("rechaza la actualización si no existe la muestra", async () => {
    repository.getById.mockResolvedValue(null);

    await expect(
      samplesService.update("inexistente", { title: "Nuevo título" }),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(repository.update).not.toHaveBeenCalled();
  });

  it("elimina una muestra existente", async () => {
    await expect(samplesService.delete(sample.id)).resolves.toBeUndefined();
    expect(repository.delete).toHaveBeenCalledWith(sample.id);
  });

  it("no elimina una muestra inexistente", async () => {
    repository.getById.mockResolvedValue(null);

    await expect(samplesService.delete("inexistente")).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(repository.delete).not.toHaveBeenCalled();
  });

  it("rechaza valores fuera de los enums del dominio", async () => {
    const input: CreateSampleInput = {
      title: "Muestra inválida",
      description: "Descripción",
      status: "Unknown" as CreateSampleInput["status"],
      properties: [DetectedProperty.Organic],
      collectedAt: "2026-01-15T00:00:00.000Z",
      sector: Sector.NorthernCrater,
    };

    expect(() => samplesService.create(input)).toThrow(BadRequestException);
    expect(repository.create).not.toHaveBeenCalled();
  });

  it("rechaza una muestra sin propiedades detectadas", async () => {
    const input: CreateSampleInput = {
      title: "Muestra sin propiedades",
      description: "Descripción",
      status: SampleStatus.Scanning,
      properties: [],
      collectedAt: "2026-01-15T00:00:00.000Z",
      sector: Sector.NorthernCrater,
    };

    expect(() => samplesService.create(input)).toThrow(BadRequestException);
    expect(repository.create).not.toHaveBeenCalled();
  });
});
