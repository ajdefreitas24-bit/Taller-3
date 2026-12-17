import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

/** Exposes application-level HTTP endpoints. */
@Controller()
export class AppController {
  /**
   * Creates the application controller.
   * @param appService Service that supplies application responses.
   */
  constructor(private readonly appService: AppService) {}

  /**
   * Handles requests to the application root.
   * @returns A plain-text application health or identification message.
   */
  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}
