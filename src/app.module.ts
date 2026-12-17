import { Module } from '@nestjs/common';
import { SamplesModule } from './samples/samples.module';

/**
 * Módulo raíz que reúne los módulos de la API.
 */
@Module({
  imports: [SamplesModule],
})
export class AppModule {}
