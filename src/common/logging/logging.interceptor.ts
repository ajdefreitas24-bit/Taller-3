import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import { catchError, finalize, Observable, throwError } from 'rxjs';
import { LOG_OPERATION } from './log-operation.decorator';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const operationName = this.reflector.getAllAndOverride<string>(
      LOG_OPERATION,
      [context.getHandler(), context.getClass()],
    );

    if (!operationName) {
      return next.handle();
    }

    const startedAt = Date.now();
    let result: 'success' | 'error' = 'success';

    return next.handle().pipe(
      catchError((error: unknown) => {
        result = 'error';
        return throwError(() => error);
      }),
      finalize(() => {
        this.logger.log(
          JSON.stringify({
            operation: operationName,
            durationMs: Date.now() - startedAt,
            result,
          }),
        );
      }),
    );
  }
}