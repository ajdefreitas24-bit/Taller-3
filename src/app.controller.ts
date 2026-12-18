import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

/** Exposes application-level HTTP endpoints. */
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('health')
  getHealth(): { status: string } {
    return { status: 'ok' };
  }
}
