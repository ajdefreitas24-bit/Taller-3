import { SetMetadata } from '@nestjs/common';

export const LOG_OPERATION = 'log-operation';

export const LogOperation = (name: string) =>
  SetMetadata(LOG_OPERATION, name);