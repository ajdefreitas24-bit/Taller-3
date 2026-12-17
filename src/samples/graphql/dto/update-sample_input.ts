import { InputType, PartialType } from '@nestjs/graphql';
import { CreateSampleInput } from './create-sample_input';

@InputType()
export class UpdateSampleInput extends PartialType(CreateSampleInput) {}