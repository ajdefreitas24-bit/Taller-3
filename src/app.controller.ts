import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

/** Exposes application-level HTTP endpoints. */
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  /**
   * Returns the default application message.
   */
  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  /** Reports that the HTTP application is running. */
  @Get('health')
  getHealth(): { status: string } {
    return { status: 'ok' };
  }
}
