import { Module } from "@nestjs/common";
import { SamplesController } from "./samples.controller";
import { SamplesRepository } from "./samples.repository";
import { SamplesService } from "./samples.service";

@Module({
  controllers: [SamplesController],
  providers: [SamplesRepository, SamplesService],
  exports: [SamplesService],
})
export class SamplesModule {}
