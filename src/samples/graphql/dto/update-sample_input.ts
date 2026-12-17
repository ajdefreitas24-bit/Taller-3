import { InputType, PartialType } from '@nestjs/graphql';
import { CreateSampleInput } from './create-sample_input';

/**
 * Patch input for updating a sample.
 *
 * All fields are optional. The update operation rejects an empty object and
 * preserves every field not included in the input.
 */
@InputType({
  description:
    'Optional sample fields to update. At least one field must be supplied.',
})
export class UpdateSampleInput extends PartialType(CreateSampleInput) {}
