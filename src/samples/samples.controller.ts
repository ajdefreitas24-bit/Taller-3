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
  findAll(): Sample[] {
    return this.samplesService.findAll();
  }

  /**
   * Obtiene una muestra por su identificador.
   *
   * @param id Identificador único de la muestra.
   * @returns La muestra solicitada.
   */
  @Get(':id')
  findOne(@Param('id') id: string): Sample {
    return this.samplesService.findOne(id);
  }

  /**
   * Registra una muestra nueva.
   *
   * @param createSampleDto Datos validados para crear la muestra.
   * @returns La muestra creada.
   */
  @Post()
  create(@Body() createSampleDto: CreateSampleDto): Sample {
    return this.samplesService.create(createSampleDto);
  }

  /**
   * Actualiza parcialmente una muestra existente.
   *
   * @param id Identificador único de la muestra.
   * @param updateSampleDto Campos que se actualizarán.
   * @returns La muestra actualizada.
   */
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateSampleDto: UpdateSampleDto,
  ): Sample {
    return this.samplesService.update(id, updateSampleDto);
  }

  /**
   * Elimina una muestra existente.
   *
   * @param id Identificador único de la muestra.
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string): void {
    this.samplesService.remove(id);
  }
}
