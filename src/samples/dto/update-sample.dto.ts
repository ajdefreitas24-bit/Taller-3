import { PartialType } from '@nestjs/mapped-types';
import { CreateSampleDto } from './create-sample.dto';

/**
 * Datos opcionales para actualizar parcialmente una muestra existente.
 */
export class UpdateSampleDto extends PartialType(CreateSampleDto) {}
