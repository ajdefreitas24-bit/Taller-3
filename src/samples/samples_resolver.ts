import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CreateSampleInput } from './graphql/dto/create-sample_input';
import { UpdateSampleInput } from './graphql/dto/update-sample_input';
import { Sample } from './graphql/samples_model';
import { SamplesGraphqlService } from './samples_service';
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
  /**
   * Creates a resolver that delegates all sample operations to the service.
   * @param samplesService Service containing the sample CRUD implementation.
   */
  constructor(private readonly samplesService: SamplesGraphqlService) {}

  /**
   * Lists every currently registered sample.
   * @returns All samples stored in the shared catalog.
   */
  @LogOperation('samples.list')
  @Query(() => [Sample], {
    name: 'samples',
    description: 'Returns every registered sample.',
  })
  samples(): Promise<Sample[]> {
    return this.samplesService.findAll();
  }

  /**
   * Finds one sample by its unique identifier.
   * @param id Globally unique sample identifier.
   * @returns The matching sample.
   * @throws NotFoundException When no sample exists for the supplied identifier.
   */
  @Query(() => Sample, {
    name: 'sample',
    description: 'Returns a sample identified by ID.',
  })
  sample(
    @Args('id', {
      type: () => ID,
      description: 'Globally unique sample identifier.',
    })
    id: string,
  ): Promise<Sample> {
    return this.samplesService.findOne(id);
  }

  /**
   * Creates a sample from validated input values.
   * @param input Complete values for the new sample.
   * @returns The newly created sample, including its generated identifier.
   */
  @LogOperation('samples.create')
  @Mutation(() => Sample, { description: 'Creates a new sample.' })
  createSample(
    @Args('input', {
      type: () => CreateSampleInput,
      description: 'Complete values for the new sample.',
    })
    input: CreateSampleInput,
  ): Promise<Sample> {
    return this.samplesService.create(input);
  }

  /**
   * Applies a partial update to an existing sample.
   * @param id Globally unique identifier of the sample to update.
   * @param input Fields to change; at least one field is required.
   * @returns The updated sample.
   * @throws NotFoundException When the sample identifier does not exist.
   * @throws BadRequestException When no fields are supplied.
   */
  @LogOperation('samples.update')
  @Mutation(() => Sample, {
    description: 'Updates fields on an existing sample.',
  })
  updateSample(
    @Args('id', {
      type: () => ID,
      description: 'Identifier of the sample to update.',
    })
    id: string,
    @Args('input', {
      type: () => UpdateSampleInput,
      description: 'Fields to change; at least one field is required.',
    })
    input: UpdateSampleInput,
  ): Promise<Sample> {
    return this.samplesService.update(id, input);
  }

  /**
   * Deletes an existing sample.
   * @param id Globally unique identifier of the sample to remove.
   * @returns `true` after the sample is successfully deleted.
   * @throws NotFoundException When the sample identifier does not exist.
   */
  @LogOperation('samples.delete')
  @Mutation(() => Boolean, {
    description: 'Deletes a sample and returns true when successful.',
  })
  deleteSample(
    @Args('id', {
      type: () => ID,
      description: 'Identifier of the sample to delete.',
    })
    id: string,
  ): Promise<boolean> {
    return this.samplesService.remove(id).then(() => true);
  }
}
