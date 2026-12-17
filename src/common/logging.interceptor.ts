import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from "@nestjs/common";
import { Request, Response } from "express";
import { catchError, finalize, Observable, throwError } from "rxjs";

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  /**
   * Logs HTTP request completion and elapsed time as a cross-cutting concern.
   */
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const type = context.getType<string>();
    let operation = `${type.toUpperCase()} ${context.getClass().name}.${context.getHandler().name}`;
    let response: Response | undefined;
    if (type === "http") {
      const http = context.switchToHttp();
      const request = http.getRequest<Request>();
      response = http.getResponse<Response>();
      operation = `${request.method} ${request.url}`;
    }
    const startedAt = Date.now();
    let failed = false;

    return next.handle().pipe(
      catchError((error: unknown) => {
        failed = true;
        return throwError(() => error);
      }),
      finalize(() => {
        const status = response ? ` ${response.statusCode}` : "";
        const message = `${operation}${status} ${Date.now() - startedAt}ms`;
        if (failed || (response && response.statusCode >= 500)) {
          this.logger.error(message);
        } else {
          this.logger.log(message);
        }
      }),
    );
  }
}
