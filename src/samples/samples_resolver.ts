import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CreateSampleInput } from './graphql/dto/create-sample_input';
import { UpdateSampleInput } from './graphql/dto/update-sample_input';
import { Sample } from './graphql/samples_model';
import { SamplesService } from './samples_service';

/**
 * Exposes sample CRUD operations through GraphQL.
 * Delegates business logic to SamplesService.
 */
@Resolver(() => Sample)
export class SamplesResolver {
  constructor(private readonly samplesService: SamplesService) {}

  /** Lists all samples. */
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
  @Mutation(() => Sample)
  createSample(
    @Args('input', { type: () => CreateSampleInput })
    input: CreateSampleInput,
  ): Sample {
    return this.samplesService.create(input);
  }

  /** Updates a sample. */
  @Mutation(() => Sample)
  updateSample(
    @Args('id', { type: () => ID }) id: string,
    @Args('input', { type: () => UpdateSampleInput })
    input: UpdateSampleInput,
  ): Sample {
    return this.samplesService.update(id, input);
  }

  /** Deletes a sample and returns true when successful. */
  @Mutation(() => Boolean)
  deleteSample(@Args('id', { type: () => ID }) id: string): boolean {
    this.samplesService.remove(id);
    return true;
  }
}