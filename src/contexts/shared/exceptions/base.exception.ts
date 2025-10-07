import { HttpException, HttpStatus } from "@nestjs/common";

export interface ErrorResponse {
  statusCode: number;
  message: string;
  error: string;
  timestamp: string;
  path?: string;
  details?: unknown;
}

export abstract class BaseException extends HttpException {
  constructor(
    message: string,
    status: HttpStatus,
    details?: unknown,
  ) {
    super(
      {
        message,
        error: HttpStatus[status],
        details,
      },
      status,
    );
  }
}
