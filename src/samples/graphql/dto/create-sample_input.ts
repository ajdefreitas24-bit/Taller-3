import { Field, GraphQLISODateTime, InputType } from '@nestjs/graphql';
import {
  ArrayNotEmpty,
  IsArray,
  IsDate,
  IsEnum,
  IsString,
  MinLength,
} from 'class-validator';
import { SampleProperty, SampleSector, SampleStatus } from '../samples_enum';

/**
 * Input required to create a sample.
 *
 * Properties and enum values are validated before the service creates the
 * sample. `fechaRecoleccion` must be a valid date-time value.
 */
@InputType({ description: 'Values required to create a sample.' })
export class CreateSampleInput {
  /** Non-empty title describing the sample. */
  @Field({ description: 'Non-empty title describing the sample.' })
  @IsString()
  @MinLength(1)
  titulo: string;

  /** Non-empty description of the sample and collection context. */
  @Field({
    description: 'Non-empty description of the sample and collection context.',
  })
  @IsString()
  @MinLength(1)
  descripcion: string;

  /** Initial processing state of the sample. */
  @Field(() => SampleStatus, {
    description: 'Initial processing state of the sample.',
  })
  @IsEnum(SampleStatus)
  estado: SampleStatus;

  /** One or more properties assigned to the sample. */
  @Field(() => [SampleProperty], {
    description: 'One or more properties assigned to the sample.',
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsEnum(SampleProperty, { each: true })
  propiedades: SampleProperty[];

  /** UTC date and time when the sample was collected. */
  @Field(() => GraphQLISODateTime, {
    description: 'UTC date and time when the sample was collected.',
  })
  @IsDate()
  fechaRecoleccion: Date;

  /** Sector where the sample was collected. */
  @Field(() => SampleSector, {
    description: 'Sector where the sample was collected.',
  })
  @IsEnum(SampleSector)
  sector: SampleSector;
}
