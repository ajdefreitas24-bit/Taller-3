import { Module } from '@nestjs/common';
import { SamplesResolver } from './samples_resolver';
import { SamplesService } from './samples_service';

@Module({
  providers: [SamplesService, SamplesResolver],
  exports: [SamplesService],
})
export class SamplesModule {}