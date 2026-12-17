import { Field, GraphQLISODateTime, InputType } from '@nestjs/graphql';
import {
  ArrayNotEmpty,
  IsArray,
  IsDate,
  IsEnum,
  IsString,
  MinLength,
} from 'class-validator';
import {
  SampleProperty,
  SampleSector,
  SampleStatus,
} from '../samples_enum';

@InputType()
export class CreateSampleInput {
  @Field()
  @IsString()
  @MinLength(1)
  titulo: string;

  @Field()
  @IsString()
  @MinLength(1)
  descripcion: string;

  @Field(() => SampleStatus)
  @IsEnum(SampleStatus)
  estado: SampleStatus;

  @Field(() => [SampleProperty])
  @IsArray()
  @ArrayNotEmpty()
  @IsEnum(SampleProperty, { each: true })
  propiedades: SampleProperty[];

  @Field(() => GraphQLISODateTime)
  @IsDate()
  fechaRecoleccion: Date;

  @Field(() => SampleSector)
  @IsEnum(SampleSector)
  sector: SampleSector;
}