import { Module } from '@nestjs/common';
import { SamplesController } from './samples.controller';
import { SamplesService } from './samples.service';

/**
 * Agrupa los componentes de la funcionalidad de muestras.
 */
@Module({
  controllers: [SamplesController],
  providers: [SamplesService],
})
export class SamplesModule {}
