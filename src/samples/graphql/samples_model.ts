import { Field, GraphQLISODateTime, ID, ObjectType } from '@nestjs/graphql';
import { SampleProperty, SampleSector, SampleStatus } from './samples_enum';

/**
 * Represents a sample registered in the inventory.
 *
 * The model is shared by GraphQL query and mutation responses. Dates are
 * exposed as UTC ISO-8601 strings and properties are represented as enum
 * values.
 */
@ObjectType({ description: 'A sample registered in the inventory.' })
export class Sample {
  /** Globally unique identifier assigned to the sample. */
  @Field(() => ID, {
    description: 'Globally unique identifier assigned to the sample.',
  })
  id: string;

  /** Human-readable title describing the sample. */
  @Field({ description: 'Human-readable title describing the sample.' })
  titulo: string;

  /** Detailed description of the sample and its collection context. */
  @Field({
    description:
      'Detailed description of the sample and its collection context.',
  })
  descripcion: string;

  /** Current processing state of the sample. */
  @Field(() => SampleStatus, {
    description: 'Current processing state of the sample.',
  })
  estado: SampleStatus;

  /** Physical or analytical properties associated with the sample. */
  @Field(() => [SampleProperty], {
    description:
      'Physical or analytical properties associated with the sample.',
  })
  propiedades: SampleProperty[];

  /** UTC date and time when the sample was collected. */
  @Field(() => GraphQLISODateTime, {
    description: 'UTC date and time when the sample was collected.',
  })
  fechaRecoleccion: Date;

  /** Sector or location area where the sample was collected. */
  @Field(() => SampleSector, {
    description: 'Sector or location area where the sample was collected.',
  })
  sector: SampleSector;
}
