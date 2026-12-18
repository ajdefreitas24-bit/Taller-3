import { Injectable } from '@nestjs/common';

/** Provides basic application-level responses. */
@Injectable()
export class AppService {
  /**
   * Returns the default application message.
   * @returns The string "Hello World!".
   */
  getHello(): string {
    return 'Hello World!';
  }
}
