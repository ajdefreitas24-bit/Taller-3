import { randomUUID } from 'node:crypto';
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateSampleDto } from './dto/create-sample.dto';
import { UpdateSampleDto } from './dto/update-sample.dto';
import { Sample } from './domain/entities/sample.entity';
import { DetectedProperty } from './domain/enums/detected-property.enum';
import { SampleStatus } from './domain/enums/sample-status.enum';
import { Sector } from './domain/enums/sector.enum';

/**
 * Gestiona las muestras mediante almacenamiento en memoria.
 *
 * La lógica de aplicación se mantiene separada del controlador HTTP para
 * facilitar su reutilización desde otros adaptadores.
 */
@Injectable()
export class SamplesService {
  private readonly samples = new Map<string, Sample>();

  /**
   * Inicializa el servicio con ejemplos de muestras.
   */
  constructor() {
    const samples = [
      new Sample({
        id: randomUUID(),
        title: 'Fragmento basáltico del cráter',
        description: 'Muestra de roca volcánica recolectada en una ladera.',
        status: SampleStatus.Cataloged,
        detectedProperties: [DetectedProperty.Crystalline],
        collectedAt: new Date('2025-03-14T09:30:00.000Z'),
        sector: Sector.NorthernCrater,
      }),
      new Sample({
        id: randomUUID(),
        title: 'Depósito orgánico subterráneo',
        description: 'Material orgánico hallado durante una perforación.',
        status: SampleStatus.Quarantined,
        detectedProperties: [
          DetectedProperty.Organic,
          DetectedProperty.Volatile,
        ],
        collectedAt: new Date('2025-06-22T16:45:00.000Z'),
        sector: Sector.AlphaSubsurface,
      }),
    ];

    for (const sample of samples) {
      this.samples.set(sample.id, sample);
    }
  }

  /**
   * Devuelve todas las muestras registradas.
   *
   * @returns Lista de muestras.
   */
  findAll(): Sample[] {
    return Array.from(this.samples.values());
  }

  /**
   * Busca una muestra por su identificador.
   *
   * @param id Identificador único de la muestra.
   * @returns La muestra encontrada.
   * @throws NotFoundException Si no existe una muestra con ese identificador.
   */
  findOne(id: string): Sample {
    const sample = this.samples.get(id);

    if (!sample) {
      throw new NotFoundException(`No se encontró la muestra con ID "${id}".`);
    }

    return sample;
  }

  /**
   * Registra una muestra y genera su identificador único.
   *
   * @param createSampleDto Datos validados de la nueva muestra.
   * @returns La muestra creada.
   */
  create(createSampleDto: CreateSampleDto): Sample {
    const sample = new Sample({
      id: randomUUID(),
      ...createSampleDto,
    });

    this.samples.set(sample.id, sample);
    return sample;
  }

  /**
   * Actualiza únicamente los campos proporcionados para una muestra.
   *
   * @param id Identificador único de la muestra.
   * @param updateSampleDto Campos que se actualizarán.
   * @returns La muestra actualizada.
   * @throws NotFoundException Si no existe una muestra con ese identificador.
   */
  update(id: string, updateSampleDto: UpdateSampleDto): Sample {
    const currentSample = this.findOne(id);
    const updatedSample = new Sample({
      ...currentSample,
      ...updateSampleDto,
    });

    this.samples.set(id, updatedSample);
    return updatedSample;
  }

  /**
   * Elimina una muestra existente.
   *
   * @param id Identificador único de la muestra.
   * @throws NotFoundException Si no existe una muestra con ese identificador.
   */
  remove(id: string): void {
    this.findOne(id);
    this.samples.delete(id);
  }
}
