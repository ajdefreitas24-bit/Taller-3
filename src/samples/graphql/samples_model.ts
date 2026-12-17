import { Field, GraphQLISODateTime, ID, ObjectType } from '@nestjs/graphql';
import {
  SampleProperty,
  SampleSector,
  SampleStatus,
} from './samples_enum';

@ObjectType()
export class Sample {
  @Field(() => ID)
  id: string;

  @Field()
  titulo: string;

  @Field()
  descripcion: string;

  @Field(() => SampleStatus)
  estado: SampleStatus;

  @Field(() => [SampleProperty])
  propiedades: SampleProperty[];

  @Field(() => GraphQLISODateTime)
  fechaRecoleccion: Date;

  @Field(() => SampleSector)
  sector: SampleSector;
}