import { Module } from "@nestjs/common";
import { SamplesRepository } from "./samples.repository";
import { SamplesService } from "./samples.service";

@Module({
  providers: [SamplesRepository, SamplesService],
  exports: [SamplesService],
})
export class SamplesModule {}
