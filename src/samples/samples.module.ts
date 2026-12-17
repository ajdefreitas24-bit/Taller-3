import { Module } from "@nestjs/common";
import { SamplesRepository } from "./samples.repository";
import { SamplesService } from "./samples.service";
import { SamplesController } from "./samples.controller";

@Module({
  controllers: [SamplesController],
  providers: [SamplesRepository, SamplesService],
  exports: [SamplesService],
})
export class SamplesModule {}
