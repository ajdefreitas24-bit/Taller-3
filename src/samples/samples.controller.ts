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
} from "@nestjs/common";
import { Sample } from "./domain/entities/sample.entity";
import { CreateSampleDto } from "./dto/create-sample.dto";
import { UpdateSampleDto } from "./dto/update-sample.dto";
import {
  CreateSampleInput,
  SampleRecord,
  UpdateSampleInput,
} from "./sample.types";
import { SamplesService } from "./samples.service";

/**
 * Adapta las solicitudes HTTP al servicio compartido de muestras.
 */
@Controller("samples")
export class SamplesController {
  /**
   * Crea el controlador con el servicio de aplicación de muestras.
   *
   * @param samplesService Servicio compartido por los adaptadores.
   */
  constructor(private readonly samplesService: SamplesService) {}

  /**
   * Obtiene todas las muestras.
   *
   * @returns Lista de muestras en el formato de la API REST.
   */
  @Get()
  async findAll(): Promise<Sample[]> {
    const records = await this.samplesService.getAll();
    return records.map((record) => this.toEntity(record));
  }

  /**
   * Busca una muestra por su identificador.
   *
   * @param id Identificador único de la muestra.
   * @returns La muestra solicitada.
   */
  @Get(":id")
  async findOne(@Param("id") id: string): Promise<Sample> {
    const record = await this.samplesService.getById(id);
    return this.toEntity(record);
  }

  /**
   * Crea una muestra y delega su persistencia al servicio compartido.
   *
   * @param createSampleDto Datos validados de la nueva muestra.
   * @returns La muestra creada.
   */
  @Post()
  async create(@Body() createSampleDto: CreateSampleDto): Promise<Sample> {
    const { detectedProperties, ...sampleFields } = createSampleDto;
    const input: CreateSampleInput = {
      ...sampleFields,
      properties: detectedProperties,
    };
    const record = await this.samplesService.create(input);

    return this.toEntity(record);
  }

  /**
   * Actualiza parcialmente una muestra existente.
   *
   * @param id Identificador único de la muestra.
   * @param updateSampleDto Campos que se actualizarán.
   * @returns La muestra actualizada.
   */
  @Patch(":id")
  async update(
    @Param("id") id: string,
    @Body() updateSampleDto: UpdateSampleDto,
  ): Promise<Sample> {
    const { detectedProperties, ...sampleFields } = updateSampleDto;
    const input: UpdateSampleInput = {
      ...sampleFields,
      ...(detectedProperties !== undefined && {
        properties: detectedProperties,
      }),
    };
    const record = await this.samplesService.update(id, input);

    return this.toEntity(record);
  }

  /**
   * Elimina una muestra existente.
   *
   * @param id Identificador único de la muestra.
   */
  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param("id") id: string): Promise<void> {
    await this.samplesService.delete(id);
  }

  /**
   * Convierte el registro compartido al modelo público de REST.
   *
   * @param record Registro devuelto por el servicio y el repositorio.
   * @returns Entidad serializable con `detectedProperties`.
   */
  private toEntity(record: SampleRecord): Sample {
    return new Sample({
      id: record.id,
      title: record.title,
      description: record.description,
      status: record.status,
      detectedProperties: record.properties,
      collectedAt: record.collectedAt,
      sector: record.sector,
    });
  }
}
