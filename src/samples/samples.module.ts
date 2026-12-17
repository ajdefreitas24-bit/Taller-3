import { Module } from '@nestjs/common';
import { LoggingInterceptor } from '../common/logging/logging.interceptor';
import { SamplesController } from './samples.controller';
import { SamplesRepository } from './samples.repository';
import { SamplesResolver } from './samples_resolver';
import { SamplesService } from './samples.service';
import { SamplesGraphqlService } from './samples_service';

@Module({
  controllers: [SamplesController],
  providers: [
    SamplesRepository,
    SamplesService,
    SamplesGraphqlService,
    SamplesResolver,
    LoggingInterceptor,
  ],
  exports: [SamplesService],
})
export class SamplesModule {}
