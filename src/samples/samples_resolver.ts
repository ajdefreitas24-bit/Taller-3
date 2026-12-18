import { UseInterceptors } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { LogOperation } from '../common/logging/log-operation.decorator';
import { LoggingInterceptor } from '../common/logging/logging.interceptor';
import { DetectedProperty as CatalogProperty } from './domain/enums/detected-property.enum';
import { SampleStatus as CatalogStatus } from './domain/enums/sample-status.enum';
import { Sector as CatalogSector } from './domain/enums/sector.enum';
import { CreateSampleInput as GraphqlCreateSampleInput } from './graphql/dto/create-sample_input';
import { UpdateSampleInput as GraphqlUpdateSampleInput } from './graphql/dto/update-sample_input';
import {
  SampleProperty as GraphqlProperty,
  SampleSector as GraphqlSector,
  SampleStatus as GraphqlStatus,
} from './graphql/samples_enum';
import { Sample as GraphqlSample } from './graphql/samples_model';
import {
  CreateSampleInput,
  SampleRecord,
  UpdateSampleInput,
} from './sample.types';
import { SamplesService } from './samples.service';

const GRAPHQL_TO_CATALOG_STATUS: Record<GraphqlStatus, CatalogStatus> = {
  [GraphqlStatus.Quarantined]: CatalogStatus.Quarantined,
  [GraphqlStatus.Scanning]: CatalogStatus.Scanning,
  [GraphqlStatus.Cataloged]: CatalogStatus.Cataloged,
  [GraphqlStatus.Decommissioned]: CatalogStatus.Decommissioned,
};

const CATALOG_TO_GRAPHQL_STATUS: Record<CatalogStatus, GraphqlStatus> = {
  [CatalogStatus.Quarantined]: GraphqlStatus.Quarantined,
  [CatalogStatus.Scanning]: GraphqlStatus.Scanning,
  [CatalogStatus.Cataloged]: GraphqlStatus.Cataloged,
  [CatalogStatus.Decommissioned]: GraphqlStatus.Decommissioned,
};

const GRAPHQL_TO_CATALOG_PROPERTY: Record<GraphqlProperty, CatalogProperty> = {
  [GraphqlProperty.Radioactive]: CatalogProperty.Radioactive,
  [GraphqlProperty.Organic]: CatalogProperty.Organic,
  [GraphqlProperty.Crystalline]: CatalogProperty.Crystalline,
  [GraphqlProperty.Volatile]: CatalogProperty.Volatile,
};

const CATALOG_TO_GRAPHQL_PROPERTY: Record<CatalogProperty, GraphqlProperty> = {
  [CatalogProperty.Radioactive]: GraphqlProperty.Radioactive,
  [CatalogProperty.Organic]: GraphqlProperty.Organic,
  [CatalogProperty.Crystalline]: GraphqlProperty.Crystalline,
  [CatalogProperty.Volatile]: GraphqlProperty.Volatile,
};

const GRAPHQL_TO_CATALOG_SECTOR: Record<GraphqlSector, CatalogSector> = {
  [GraphqlSector.CRATER_NORTE]: CatalogSector.NorthernCrater,
  [GraphqlSector.SUBSUELO_ALPHA]: CatalogSector.AlphaSubsurface,
  [GraphqlSector.ZONA_ABISAL]: CatalogSector.AbyssalZone,
};

const CATALOG_TO_GRAPHQL_SECTOR: Record<CatalogSector, GraphqlSector> = {
  [CatalogSector.NorthernCrater]: GraphqlSector.CRATER_NORTE,
  [CatalogSector.AlphaSubsurface]: GraphqlSector.SUBSUELO_ALPHA,
  [CatalogSector.AbyssalZone]: GraphqlSector.ZONA_ABISAL,
};

function toCatalogCreateInput(
  input: GraphqlCreateSampleInput,
): CreateSampleInput {
  return {
    title: input.titulo,
    description: input.descripcion,
    status: GRAPHQL_TO_CATALOG_STATUS[input.estado],
    properties: input.propiedades.map(
      (property) => GRAPHQL_TO_CATALOG_PROPERTY[property],
    ),
    collectedAt: input.fechaRecoleccion,
    sector: GRAPHQL_TO_CATALOG_SECTOR[input.sector],
  };
}

function toCatalogUpdateInput(
  input: GraphqlUpdateSampleInput,
): UpdateSampleInput {
  return {
    ...(input.titulo !== undefined && { title: input.titulo }),
    ...(input.descripcion !== undefined && { description: input.descripcion }),
    ...(input.estado !== undefined && {
      status: GRAPHQL_TO_CATALOG_STATUS[input.estado],
    }),
    ...(input.propiedades !== undefined && {
      properties: input.propiedades.map(
        (property) => GRAPHQL_TO_CATALOG_PROPERTY[property],
      ),
    }),
    ...(input.fechaRecoleccion !== undefined && {
      collectedAt: input.fechaRecoleccion,
    }),
    ...(input.sector !== undefined && {
      sector: GRAPHQL_TO_CATALOG_SECTOR[input.sector],
    }),
  };
}

function toGraphqlSample(record: SampleRecord): GraphqlSample {
  return {
    id: record.id,
    titulo: record.title,
    descripcion: record.description,
    estado: CATALOG_TO_GRAPHQL_STATUS[record.status],
    propiedades: record.properties.map(
      (property) => CATALOG_TO_GRAPHQL_PROPERTY[property],
    ),
    fechaRecoleccion: record.collectedAt,
    sector: CATALOG_TO_GRAPHQL_SECTOR[record.sector],
  };
}

/**
 * Exposes the Prisma-backed sample catalog through GraphQL.
 */
@UseInterceptors(LoggingInterceptor)
@Resolver(() => GraphqlSample)
export class SamplesResolver {
  constructor(private readonly samplesService: SamplesService) {}

  @LogOperation('samples.list')
  @Query(() => [GraphqlSample], {
    name: 'samples',
    description: 'Returns every registered sample.',
  })
  async samples(): Promise<GraphqlSample[]> {
    const records = await this.samplesService.getAll();
    return records.map(toGraphqlSample);
  }

  @Query(() => GraphqlSample, {
    name: 'sample',
    description: 'Returns a sample identified by ID.',
  })
  async sample(
    @Args('id', {
      type: () => ID,
      description: 'Globally unique sample identifier.',
    })
    id: string,
  ): Promise<GraphqlSample> {
    const record = await this.samplesService.getById(id);
    return toGraphqlSample(record);
  }

  @LogOperation('samples.create')
  @Mutation(() => GraphqlSample, { description: 'Creates a new sample.' })
  async createSample(
    @Args('input', {
      description: 'Complete values for the new sample.',
    })
    input: GraphqlCreateSampleInput,
  ): Promise<GraphqlSample> {
    const record = await this.samplesService.create(
      toCatalogCreateInput(input),
    );
    return toGraphqlSample(record);
  }

  @LogOperation('samples.update')
  @Mutation(() => GraphqlSample, {
    description: 'Updates fields on an existing sample.',
  })
  async updateSample(
    @Args('id', {
      type: () => ID,
      description: 'Identifier of the sample to update.',
    })
    id: string,
    @Args('input', {
      description: 'Fields to change; at least one field is required.',
    })
    input: GraphqlUpdateSampleInput,
  ): Promise<GraphqlSample> {
    const record = await this.samplesService.update(
      id,
      toCatalogUpdateInput(input),
    );
    return toGraphqlSample(record);
  }

  @LogOperation('samples.delete')
  @Mutation(() => Boolean, {
    description: 'Deletes a sample and returns true when successful.',
  })
  async deleteSample(
    @Args('id', {
      type: () => ID,
      description: 'Identifier of the sample to delete.',
    })
    id: string,
  ): Promise<boolean> {
    await this.samplesService.delete(id);
    return true;
  }
}
