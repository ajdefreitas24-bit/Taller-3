import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import {
  CreateSampleInput,
  DetectedProperty,
  ExplorationSector,
  SampleRecord,
  SampleStatus,
  UpdateSampleInput,
} from "./sample.types";

@Injectable()
export class SamplesRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Returns all samples with their detected properties.
   */
  async getAll(): Promise<SampleRecord[]> {
    const samples = await this.prisma.sample.findMany({
      include: { properties: true },
      orderBy: { collectedAt: "desc" },
    });
    return samples.map((sample) => this.toRecord(sample));
  }

  /**
   * Finds one sample by its unique identifier.
   */
  async getById(id: string): Promise<SampleRecord | null> {
    const sample = await this.prisma.sample.findUnique({
      where: { id },
      include: { properties: true },
    });
    return sample ? this.toRecord(sample) : null;
  }

  /**
   * Persists a sample and its property relations.
   */
  async create(input: CreateSampleInput): Promise<SampleRecord> {
    const sample = await this.prisma.sample.create({
      data: {
        title: input.title,
        description: input.description,
        status: input.status,
        collectedAt: this.toDate(input.collectedAt),
        sector: input.sector,
        properties: {
          create: input.properties.map((value) => ({ value })),
        },
      },
      include: { properties: true },
    });
    return this.toRecord(sample);
  }

  /**
   * Updates supplied fields and replaces property relations when provided.
   */
  async update(id: string, input: UpdateSampleInput): Promise<SampleRecord> {
    const data: Prisma.SampleUpdateInput = {};
    if (input.title !== undefined) data.title = input.title;
    if (input.description !== undefined) data.description = input.description;
    if (input.status !== undefined) data.status = input.status;
    if (input.collectedAt !== undefined) {
      data.collectedAt = this.toDate(input.collectedAt);
    }
    if (input.sector !== undefined) data.sector = input.sector;
    if (input.properties !== undefined) {
      data.properties = {
        deleteMany: {},
        create: input.properties.map((value) => ({ value })),
      };
    }

    const sample = await this.prisma.sample.update({
      where: { id },
      data,
      include: { properties: true },
    });
    return this.toRecord(sample);
  }

  /**
   * Deletes a sample; related properties are removed by the database relation.
   */
  async delete(id: string): Promise<void> {
    await this.prisma.sample.delete({ where: { id } });
  }

  private toDate(value: Date | string): Date {
    return value instanceof Date ? value : new Date(value);
  }

  private toRecord(
    sample: Prisma.SampleGetPayload<{ include: { properties: true } }>,
  ): SampleRecord {
    return {
      id: sample.id,
      title: sample.title,
      description: sample.description,
      status: sample.status as SampleStatus,
      properties: sample.properties.map(
        (property) => property.value as DetectedProperty,
      ),
      collectedAt: sample.collectedAt,
      sector: sample.sector as ExplorationSector,
      createdAt: sample.createdAt,
      updatedAt: sample.updatedAt,
    };
  }
}
