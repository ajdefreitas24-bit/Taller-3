import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CreateSampleInput } from './graphql/dto/create-sample_input';
import { UpdateSampleInput } from './graphql/dto/update-sample_input';
import { Sample } from './graphql/samples_model';
import { SamplesService } from './samples_service';
import { UseInterceptors } from '@nestjs/common';
import { LogOperation } from '../common/logging/log-operation.decorator';
import { LoggingInterceptor } from '../common/logging/logging.interceptor';

/**
 * Exposes sample CRUD operations through GraphQL.
 * Delegates business logic to SamplesService.
 */
@UseInterceptors(LoggingInterceptor)
@Resolver(() => Sample)
export class SamplesResolver {
  constructor(private readonly samplesService: SamplesService) {}

  /** Lists all samples. */
  @LogOperation('samples.list')
  @Query(() => [Sample], { name: 'samples' })
  samples(): Sample[] {
    return this.samplesService.findAll();
  }

  /** Finds a sample by ID. The service throws if it does not exist. */
  @Query(() => Sample, { name: 'sample' })
  sample(@Args('id', { type: () => ID }) id: string): Sample {
    return this.samplesService.findOne(id);
  }

  /** Creates a sample. */
  @LogOperation('samples.create')
  @Mutation(() => Sample)
  createSample(
    @Args('input', { type: () => CreateSampleInput })
    input: CreateSampleInput,
  ): Sample {
    return this.samplesService.create(input);
  }

  /** Updates a sample. */
  @LogOperation('samples.update')
  @Mutation(() => Sample)
  updateSample(
    @Args('id', { type: () => ID }) id: string,
    @Args('input', { type: () => UpdateSampleInput })
    input: UpdateSampleInput,
  ): Sample {
    return this.samplesService.update(id, input);
  }

  /** Deletes a sample and returns true when successful. */
  @LogOperation('samples.delete')
  @Mutation(() => Boolean)
  deleteSample(@Args('id', { type: () => ID }) id: string): boolean {
    this.samplesService.remove(id);
    return true;
  }
}