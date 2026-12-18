import { Controller, Get, Res } from '@nestjs/common';
import type { Response } from 'express';
import { join } from 'node:path';

/** Exposes the web interface and application health endpoint. */
@Controller()
export class AppController {
  /**
   * Serves the sample catalog interface.
   */
  @Get()
  getHome(@Res() response: Response): void {
    response.sendFile(join(__dirname, 'web', 'index.html'));
  }

  /** Reports that the HTTP application is running. */
  @Get('health')
  getHealth(): { status: string } {
    return { status: 'ok' };
  }
}
