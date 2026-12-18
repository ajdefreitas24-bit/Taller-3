import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsString,
} from 'class-validator';
import { DetectedProperty } from '../domain/enums/detected-property.enum';
import { SampleStatus } from '../domain/enums/sample-status.enum';
import { Sector } from '../domain/enums/sector.enum';

/**
 * Datos validados requeridos para registrar una muestra.
 */
export class CreateSampleDto {
  /** Título descriptivo de la muestra. */
  @IsString()
  @IsNotEmpty()
  title!: string;

  /** Descripción de la muestra y sus características conocidas. */
  @IsString()
  @IsNotEmpty()
  description!: string;

  /** Estado actual de análisis o catalogación. */
  @IsEnum(SampleStatus)
  status!: SampleStatus;

  /** Propiedades detectadas; debe contener al menos un valor válido. */
  @IsArray()
  @ArrayNotEmpty()
  @IsEnum(DetectedProperty, { each: true })
  detectedProperties!: DetectedProperty[];

  /** Fecha y hora de recolección en formato de fecha válido. */
  @Type(() => Date)
  @IsDate()
  collectedAt!: Date;

  /** Sector o bioma donde se recolectó la muestra. */
  @IsEnum(Sector)
  sector!: Sector;
}
