import { Module } from '@nestjs/common';
import { SamplesResolver } from './samples_resolver';
import { SamplesService } from './samples_service';
import { LoggingInterceptor } from '../common/logging/logging.interceptor';

@Module({
  providers: [SamplesService, SamplesResolver, LoggingInterceptor],
  exports: [SamplesService],
})
export class SamplesModule {}