import { Module } from '@nestjs/common';
import { LoggingInterceptor } from '../common/logging/logging.interceptor';
import { SamplesController } from './samples.controller';
import { SamplesRepository } from './samples.repository';
import { SamplesResolver } from './samples_resolver';
import { SamplesService as RestSamplesService } from './samples.service';
import { SamplesService as GraphqlSamplesService } from './samples_service';

@Module({
  controllers: [SamplesController],
  providers: [
    SamplesRepository,
    RestSamplesService,
    GraphqlSamplesService,
    SamplesResolver,
    LoggingInterceptor,
  ],
  exports: [RestSamplesService, GraphqlSamplesService],
})
export class SamplesModule {}
