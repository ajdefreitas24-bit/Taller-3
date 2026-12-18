import { DetectedProperty } from '../enums/detected-property.enum';
import { SampleStatus } from '../enums/sample-status.enum';
import { Sector } from '../enums/sector.enum';

/**
 * Datos necesarios para construir una entidad de muestra.
 */
export interface SampleProperties {
  /** Identificador único de la muestra. */
  id: string;
  /** Título descriptivo de la muestra. */
  title: string;
  /** Descripción de la muestra y sus características conocidas. */
  description: string;
  /** Estado actual de análisis o catalogación. */
  status: SampleStatus;
  /** Propiedades detectadas durante la exploración. */
  detectedProperties: DetectedProperty[];
  /** Fecha y hora en que se recolectó la muestra. */
  collectedAt: Date;
  /** Sector o bioma donde se recolectó la muestra. */
  sector: Sector;
}

/**
 * Entidad de dominio que representa una muestra recolectada en una exploración.
 *
 * No depende de NestJS ni de conceptos HTTP para poder reutilizarse desde
 * otros adaptadores, como GraphQL o procesos internos.
 */
export class Sample {
  /** Identificador único de la muestra. */
  readonly id: string;

  /** Título descriptivo de la muestra. */
  readonly title: string;

  /** Descripción de la muestra y sus características conocidas. */
  readonly description: string;

  /** Estado actual de análisis o catalogación. */
  readonly status: SampleStatus;

  /** Propiedades detectadas durante la exploración. */
  readonly detectedProperties: DetectedProperty[];

  /** Fecha y hora en que se recolectó la muestra. */
  readonly collectedAt: Date;

  /** Sector o bioma donde se recolectó la muestra. */
  readonly sector: Sector;

  /**
   * Crea una muestra a partir de sus propiedades de dominio.
   *
   * @param properties Datos tipados de la muestra.
   */
  constructor(properties: SampleProperties) {
    this.id = properties.id;
    this.title = properties.title;
    this.description = properties.description;
    this.status = properties.status;
    this.detectedProperties = [...properties.detectedProperties];
    this.collectedAt = new Date(properties.collectedAt);
    this.sector = properties.sector;
  }
}
