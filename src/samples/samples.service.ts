import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import {
  DETECTED_PROPERTIES,
  EXPLORATION_SECTORS,
  SAMPLE_STATUSES,
  CreateSampleInput,
  SampleRecord,
  UpdateSampleInput,
} from "./sample.types";
import { SamplesRepository } from "./samples.repository";

@Injectable()
export class SamplesService {
  constructor(
    @Inject(SamplesRepository)
    private readonly samplesRepository: Pick<
      SamplesRepository,
      "getAll" | "getById" | "create" | "update" | "delete"
    >,
  ) {}

  /**
   * Returns the complete catalog, shared by REST and GraphQL adapters.
   */
  getAll(): Promise<SampleRecord[]> {
    return this.samplesRepository.getAll();
  }

  /**
   * Returns a sample or raises a not-found error.
   */
  async getById(id: string): Promise<SampleRecord> {
    const sample = await this.samplesRepository.getById(id);
    if (!sample) {
      throw new NotFoundException(`Sample "${id}" was not found`);
    }
    return sample;
  }

  /**
   * Validates and creates a sample.
   */
  create(input: CreateSampleInput): Promise<SampleRecord> {
    this.validateInput(input, true);
    return this.samplesRepository.create({
      ...input,
      title: input.title.trim(),
      properties: [...new Set(input.properties)],
      collectedAt: this.parseDate(input.collectedAt),
    });
  }

  /**
   * Validates and updates an existing sample.
   */
  async update(id: string, input: UpdateSampleInput): Promise<SampleRecord> {
    this.validateInput(input, false);
    await this.getById(id);

    try {
      return await this.samplesRepository.update(id, {
        ...input,
        ...(input.title !== undefined && { title: input.title.trim() }),
        ...(input.properties !== undefined && {
          properties: [...new Set(input.properties)],
        }),
        ...(input.collectedAt !== undefined && {
          collectedAt: this.parseDate(input.collectedAt),
        }),
      });
    } catch (error) {
      this.rethrowMissingRecord(error, id);
    }
  }

  /**
   * Deletes an existing sample and its related detected properties.
   */
  async delete(id: string): Promise<void> {
    await this.getById(id);
    try {
      await this.samplesRepository.delete(id);
    } catch (error) {
      this.rethrowMissingRecord(error, id);
    }
  }

  private validateInput(
    input: CreateSampleInput | UpdateSampleInput,
    required: boolean,
  ): void {
    if (required || input.title !== undefined) {
      if (typeof input.title !== "string" || !input.title.trim()) {
        throw new BadRequestException("title must not be empty");
      }
    }
    if (required || input.description !== undefined) {
      if (typeof input.description !== "string" || !input.description.trim()) {
        throw new BadRequestException("description must not be empty");
      }
    }
    if (
      input.status !== undefined &&
      !this.isOneOf(SAMPLE_STATUSES, input.status)
    ) {
      throw new BadRequestException(
        `status must be one of: ${SAMPLE_STATUSES.join(", ")}`,
      );
    }
    if (
      input.sector !== undefined &&
      !this.isOneOf(EXPLORATION_SECTORS, input.sector)
    ) {
      throw new BadRequestException(
        `sector must be one of: ${EXPLORATION_SECTORS.join(", ")}`,
      );
    }
    if (input.properties !== undefined) {
      if (
        !Array.isArray(input.properties) ||
        input.properties.length === 0 ||
        !input.properties.every((value) =>
          this.isOneOf(DETECTED_PROPERTIES, value),
        )
      ) {
        throw new BadRequestException(
          `properties must be a non-empty array containing only: ${DETECTED_PROPERTIES.join(", ")}`,
        );
      }
    } else if (required) {
      throw new BadRequestException("properties must be an array");
    }
    if (
      required &&
      (input.status === undefined || input.sector === undefined)
    ) {
      throw new BadRequestException("status and sector are required");
    }
    if (input.collectedAt !== undefined) {
      this.parseDate(input.collectedAt);
    } else if (required) {
      throw new BadRequestException("collectedAt is required");
    }
  }

  private parseDate(value: Date | string): Date {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException("collectedAt must be a valid date");
    }
    return date;
  }

  private isOneOf<const Values extends readonly string[]>(
    values: Values,
    value: unknown,
  ): value is Values[number] {
    return typeof value === "string" && values.includes(value);
  }

  private rethrowMissingRecord(error: unknown, id: string): never {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      throw new NotFoundException(`Sample "${id}" was not found`);
    }
    throw error;
  }
}
