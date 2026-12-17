import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateSampleDto } from './dto/create-sample.dto';
import { UpdateSampleDto } from './dto/update-sample.dto';
import { Sample } from './domain/entities/sample.entity';
import { DetectedProperty } from './domain/enums/detected-property.enum';
import { SampleStatus } from './domain/enums/sample-status.enum';
import { Sector } from './domain/enums/sector.enum';
import {
  CreateSampleInput,
  SampleRecord,
  UpdateSampleInput,
} from './sample.types';
import { SamplesService } from './samples.service';

/**
 * Expone las operaciones REST para administrar muestras.
 */
@Controller('samples')
export class SamplesController {
  /**
   * Crea el controlador con el servicio de muestras.
   *
   * @param samplesService Servicio que contiene la lógica de aplicación.
   */
  constructor(private readonly samplesService: SamplesService) {}

  /**
   * Obtiene todas las muestras registradas.
   *
   * @returns Lista de muestras.
   */
  @Get()
  async findAll(): Promise<Sample[]> {
    const samples = await this.samplesService.getAll();
    return samples.map((sample) => this.toEntity(sample));
  }

  /**
   * Obtiene una muestra por su identificador.
   *
   * @param id Identificador único de la muestra.
   * @returns La muestra solicitada.
   */
  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Sample> {
    return this.toEntity(await this.samplesService.getById(id));
  }

  /**
   * Registra una muestra nueva.
   *
   * @param createSampleDto Datos validados para crear la muestra.
   * @returns La muestra creada.
   */
  @Post()
  async create(@Body() createSampleDto: CreateSampleDto): Promise<Sample> {
    const input: CreateSampleInput = {
      title: createSampleDto.title,
      description: createSampleDto.description,
      status: createSampleDto.status,
      properties: createSampleDto.detectedProperties,
      collectedAt: createSampleDto.collectedAt,
      sector: createSampleDto.sector,
    };
    return this.toEntity(await this.samplesService.create(input));
  }

  /**
   * Actualiza parcialmente una muestra existente.
   *
   * @param id Identificador único de la muestra.
   * @param updateSampleDto Campos que se actualizarán.
   * @returns La muestra actualizada.
   */
  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateSampleDto: UpdateSampleDto,
  ): Promise<Sample> {
    const input: UpdateSampleInput = {
      ...(updateSampleDto.title !== undefined && {
        title: updateSampleDto.title,
      }),
      ...(updateSampleDto.description !== undefined && {
        description: updateSampleDto.description,
      }),
      ...(updateSampleDto.status !== undefined && {
        status: updateSampleDto.status,
      }),
      ...(updateSampleDto.detectedProperties !== undefined && {
        properties: updateSampleDto.detectedProperties,
      }),
      ...(updateSampleDto.collectedAt !== undefined && {
        collectedAt: updateSampleDto.collectedAt,
      }),
      ...(updateSampleDto.sector !== undefined && {
        sector: updateSampleDto.sector,
      }),
    };
    return this.toEntity(await this.samplesService.update(id, input));
  }

  /**
   * Elimina una muestra existente.
   *
   * @param id Identificador único de la muestra.
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    await this.samplesService.delete(id);
  }

  private toEntity(sample: SampleRecord): Sample {
    return new Sample({
      id: sample.id,
      title: sample.title,
      description: sample.description,
      status: this.toEnumValue(Object.values(SampleStatus), sample.status),
      detectedProperties: sample.properties.map((property) =>
        this.toEnumValue(Object.values(DetectedProperty), property),
      ),
      collectedAt: sample.collectedAt,
      sector: this.toEnumValue(Object.values(Sector), sample.sector),
    });
  }

  private toEnumValue<T extends string>(
    values: readonly T[],
    value: string,
  ): T {
    const enumValue = values.find((candidate) => candidate === value);
    if (enumValue === undefined) {
      throw new Error(`Unexpected sample value "${value}"`);
    }
    return enumValue;
  }
}
