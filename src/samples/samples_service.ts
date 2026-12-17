import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { CreateSampleInput } from './graphql/dto/create-sample_input';
import { UpdateSampleInput } from './graphql/dto/update-sample_input';
import {
  SampleProperty,
  SampleSector,
  SampleStatus,
} from './graphql/samples_enum';
import { Sample } from './graphql/samples_model';
import {
  DetectedProperty as CatalogProperty,
  ExplorationSector,
  SampleRecord,
  SampleStatus as CatalogStatus,
} from './sample.types';
import { SamplesService as CatalogSamplesService } from './samples.service';

const STATUS_TO_CATALOG: Record<SampleStatus, CatalogStatus> = {
  [SampleStatus.Quarantined]: 'Quarantined',
  [SampleStatus.Scanning]: 'Scanning',
  [SampleStatus.Cataloged]: 'Cataloged',
  [SampleStatus.Decommissioned]: 'Decommissioned',
};

const STATUS_FROM_CATALOG: Record<CatalogStatus, SampleStatus> = {
  Quarantined: SampleStatus.Quarantined,
  Scanning: SampleStatus.Scanning,
  Cataloged: SampleStatus.Cataloged,
  Decommissioned: SampleStatus.Decommissioned,
};

const PROPERTY_TO_CATALOG: Record<SampleProperty, CatalogProperty> = {
  [SampleProperty.Radioactive]: 'Radioactive',
  [SampleProperty.Organic]: 'Organic',
  [SampleProperty.Crystalline]: 'Crystalline',
  [SampleProperty.Volatile]: 'Volatile',
};

const PROPERTY_FROM_CATALOG: Record<CatalogProperty, SampleProperty> = {
  Radioactive: SampleProperty.Radioactive,
  Organic: SampleProperty.Organic,
  Crystalline: SampleProperty.Crystalline,
  Volatile: SampleProperty.Volatile,
};

const SECTOR_TO_CATALOG: Record<SampleSector, ExplorationSector> = {
  [SampleSector.CRATER_NORTE]: 'Cráter Norte',
  [SampleSector.SUBSUELO_ALPHA]: 'Subsuelo Alpha',
  [SampleSector.ZONA_ABISAL]: 'Zona Abisal',
};

const SECTOR_FROM_CATALOG: Record<ExplorationSector, SampleSector> = {
  'Cráter Norte': SampleSector.CRATER_NORTE,
  'Subsuelo Alpha': SampleSector.SUBSUELO_ALPHA,
  'Zona Abisal': SampleSector.ZONA_ABISAL,
};

/**
 * Adapts the GraphQL model to the shared persistent sample catalog.
 */
@Injectable()
export class SamplesGraphqlService {
  private readonly logger = new Logger(SamplesGraphqlService.name);

  constructor(private readonly catalog: CatalogSamplesService) {}

  async findAll(): Promise<Sample[]> {
    const records = await this.catalog.getAll();
    this.logger.log('Listed samples');
    return records.map((record) => this.toGraphqlSample(record));
  }

  async findOne(id: string): Promise<Sample> {
    return this.toGraphqlSample(await this.catalog.getById(id));
  }

  async create(input: CreateSampleInput): Promise<Sample> {
    const record = await this.catalog.create({
      title: input.titulo,
      description: input.descripcion,
      status: STATUS_TO_CATALOG[input.estado],
      properties: input.propiedades.map(
        (property) => PROPERTY_TO_CATALOG[property],
      ),
      collectedAt: input.fechaRecoleccion,
      sector: SECTOR_TO_CATALOG[input.sector],
    });
    this.logger.log(`Created sample: ${record.id}`);
    return this.toGraphqlSample(record);
  }

  async update(id: string, input: UpdateSampleInput): Promise<Sample> {
    if (Object.keys(input).length === 0) {
      throw new BadRequestException('At least one field must be provided.');
    }

    const record = await this.catalog.update(id, {
      ...(input.titulo !== undefined && { title: input.titulo }),
      ...(input.descripcion !== undefined && {
        description: input.descripcion,
      }),
      ...(input.estado !== undefined && {
        status: STATUS_TO_CATALOG[input.estado],
      }),
      ...(input.propiedades !== undefined && {
        properties: input.propiedades.map(
          (property) => PROPERTY_TO_CATALOG[property],
        ),
      }),
      ...(input.fechaRecoleccion !== undefined && {
        collectedAt: input.fechaRecoleccion,
      }),
      ...(input.sector !== undefined && {
        sector: SECTOR_TO_CATALOG[input.sector],
      }),
    });
    this.logger.log(`Updated sample: ${id}`);
    return this.toGraphqlSample(record);
  }

  async remove(id: string): Promise<void> {
    await this.catalog.delete(id);
    this.logger.log(`Deleted sample: ${id}`);
  }

  private toGraphqlSample(record: SampleRecord): Sample {
    return {
      id: record.id,
      titulo: record.title,
      descripcion: record.description,
      estado: STATUS_FROM_CATALOG[record.status],
      propiedades: record.properties.map(
        (property) => PROPERTY_FROM_CATALOG[property],
      ),
      fechaRecoleccion: record.collectedAt,
      sector: SECTOR_FROM_CATALOG[record.sector],
    };
  }
}
