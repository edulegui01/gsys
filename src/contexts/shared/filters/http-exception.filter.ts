import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Inject,
  Logger,
} from "@nestjs/common";
import { FastifyReply, FastifyRequest } from "fastify";

import { ErrorResponse } from "@/shared/exceptions";

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(@Inject(Logger) private readonly logger: Logger) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<FastifyReply>();
    const request = ctx.getRequest<FastifyRequest>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const errorResponse: ErrorResponse = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message: this.getErrorMessage(exception),
      error: HttpStatus[status],
      details: this.getErrorDetails(exception),
    };

    // Log error
    if (status >= 500) {
      this.logger.error(
        `HTTP ${status} Error`,
        exception instanceof Error ? exception.stack : exception,
      );
    } else {
      this.logger.warn(`HTTP ${status} Error: ${errorResponse.message}`);
    }

    response.status(status).send(errorResponse);
  }

  private getErrorMessage(exception: unknown): string {
    if (exception instanceof HttpException) {
      const response = exception.getResponse();
      if (typeof response === "string") {
        return response;
      }
      if (typeof response === "object" && "message" in response) {
        const message = response.message;
        return Array.isArray(message) ? message.join(", ") : String(message);
      }
    }

    if (exception instanceof Error) {
      return exception.message;
    }

    return "Internal server error";
  }

  private getErrorDetails(exception: unknown): unknown {
    if (exception instanceof HttpException) {
      const response = exception.getResponse();
      if (typeof response === "object" && "details" in response) {
        return response.details;
      }
    }
    return undefined;
  }
}
