import { BadRequestException, NotFoundException } from "@nestjs/common";
import {
  CreateSampleInput,
  SampleRecord,
  UpdateSampleInput,
} from "./sample.types";
import { SamplesRepository } from "./samples.repository";
import { SamplesService } from "./samples.service";

describe("SamplesService", () => {
  const sample: SampleRecord = {
    id: "sample-1",
    title: "Silicate core",
    description: "A crystalline geological sample",
    status: "Cataloged",
    properties: ["Crystalline"],
    collectedAt: new Date("2026-01-15T00:00:00.000Z"),
    sector: "Cráter Norte",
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

  let service: SamplesService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new SamplesService(repository);
    repository.getById.mockResolvedValue(sample);
    repository.create.mockResolvedValue(sample);
  });

  it("normalizes and deduplicates values before persisting a sample", async () => {
    await service.create({
      title: "  Silicate core  ",
      description: "A crystalline geological sample",
      status: "Cataloged",
      properties: ["Crystalline", "Crystalline"],
      collectedAt: "2026-01-15T00:00:00.000Z",
      sector: "Cráter Norte",
    });

    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Silicate core",
        properties: ["Crystalline"],
        collectedAt: new Date("2026-01-15T00:00:00.000Z"),
      }),
    );
  });

  it("rejects values outside the domain before repository access", async () => {
    expect(() =>
      service.create({
        title: "Unclassified",
        description: "Unknown state",
        status: "Unknown" as CreateSampleInput["status"],
        properties: [],
        collectedAt: "2026-01-15T00:00:00.000Z",
        sector: "Cráter Norte",
      }),
    ).toThrow(BadRequestException);

    expect(repository.create).not.toHaveBeenCalled();
  });

  it("raises not found when an identifier is absent", async () => {
    repository.getById.mockResolvedValue(null);

    await expect(service.getById("missing")).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
