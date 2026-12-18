import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { validateEnvironment } from "./config/validate-environment";
import { PrismaModule } from "./prisma/prisma.module";
import { SamplesModule } from "./samples/samples.module";
import { AppController } from "./app.controller";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnvironment,
    }),
    PrismaModule,
    SamplesModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
