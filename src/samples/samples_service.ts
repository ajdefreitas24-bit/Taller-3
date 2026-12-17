import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { CreateSampleInput } from './graphql/dto/create-sample_input';
import { UpdateSampleInput } from './graphql/dto/update-sample_input';
import {
  SampleProperty,
  SampleSector,
  SampleStatus,
} from './graphql/samples_enum';
import { Sample } from './graphql/samples_model';

/**
 * Implements sample CRUD operations shared by REST and GraphQL.
 *
 * This version stores samples in memory. Its data is reset when the server
 * restarts; replace the Map with a repository to persist data.
 */
@Injectable()
export class SamplesService {
  private readonly logger = new Logger(SamplesService.name);
  private readonly samples = new Map<string, Sample>();

  /**
   * Initializes the in-memory inventory with one demonstration sample.
   *
   * The seeded record makes the API usable immediately after startup. It is
   * reset together with the rest of the Map whenever the process restarts.
   */
  constructor() {
    const initialSample: Sample = {
      id: 'sample-001',
      titulo: 'Muestra del Cráter Norte',
      descripcion: 'Registro inicial para probar las APIs.',
      estado: SampleStatus.Quarantined,
      propiedades: [SampleProperty.Crystalline],
      fechaRecoleccion: new Date('2026-12-10T10:00:00.000Z'),
      sector: SampleSector.CRATER_NORTE,
    };

    this.samples.set(initialSample.id, initialSample);
  }

  /**
   * Returns copies of all samples currently stored in memory.
   * @returns A new array containing copies of every sample.
   */
  findAll(): Sample[] {
    this.logger.log('Listed samples');
    return [...this.samples.values()].map((sample) => this.copySample(sample));
  }

  /**
   * Finds a sample by its unique identifier.
   * @param id Identifier of the sample to find.
   * @returns A copy of the matching sample.
   * @throws NotFoundException When no sample exists for the supplied identifier.
   */
  findOne(id: string): Sample {
    const sample = this.samples.get(id);

    if (!sample) {
      this.logger.warn(`Sample not found: ${id}`);
      throw new NotFoundException(`No sample found with id "${id}".`);
    }

    return this.copySample(sample);
  }

  /**
   * Creates a sample and assigns a UUID identifier.
   * @param input Validated values for the new sample.
   * @returns A copy of the newly stored sample.
   */
  create(input: CreateSampleInput): Sample {
    const sample: Sample = {
      id: randomUUID(),
      titulo: input.titulo,
      descripcion: input.descripcion,
      estado: input.estado,
      propiedades: [...input.propiedades],
      fechaRecoleccion: new Date(input.fechaRecoleccion),
      sector: input.sector,
    };

    this.samples.set(sample.id, sample);
    this.logger.log(`Created sample: ${sample.id}`);

    return this.copySample(sample);
  }

  /**
   * Partially updates an existing sample.
   * @param id Identifier of the sample to update.
   * @param input Fields to change. An empty object is rejected.
   * @returns A copy of the updated sample.
   * @throws NotFoundException When no sample exists for the supplied identifier.
   * @throws BadRequestException When no fields are supplied for the update.
   */
  update(id: string, input: UpdateSampleInput): Sample {
    const current = this.samples.get(id);

    if (!current) {
      this.logger.warn(`Sample not found for update: ${id}`);
      throw new NotFoundException(`No sample found with id "${id}".`);
    }

    if (Object.keys(input).length === 0) {
      throw new BadRequestException('At least one field must be provided.');
    }

    const updated: Sample = {
      ...current,
      ...input,
      id: current.id,
      fechaRecoleccion: input.fechaRecoleccion
        ? new Date(input.fechaRecoleccion)
        : current.fechaRecoleccion,
      propiedades: input.propiedades
        ? [...input.propiedades]
        : current.propiedades,
    };

    this.samples.set(id, updated);
    this.logger.log(`Updated sample: ${id}`);

    return this.copySample(updated);
  }

  /**
   * Deletes an existing sample.
   * @param id Identifier of the sample to delete.
   * @returns Nothing.
   * @throws NotFoundException When no sample exists for the supplied identifier.
   */
  remove(id: string): void {
    if (!this.samples.has(id)) {
      this.logger.warn(`Sample not found for deletion: ${id}`);
      throw new NotFoundException(`No sample found with id "${id}".`);
    }

    this.samples.delete(id);
    this.logger.log(`Deleted sample: ${id}`);
  }

  private copySample(sample: Sample): Sample {
    return {
      ...sample,
      fechaRecoleccion: new Date(sample.fechaRecoleccion),
      propiedades: [...sample.propiedades],
    };
  }
}
