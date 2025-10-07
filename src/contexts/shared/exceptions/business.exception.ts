import { HttpStatus } from "@nestjs/common";

import { BaseException } from "./base.exception";

export class BusinessException extends BaseException {
  constructor(message: string, details?: unknown) {
    super(message, HttpStatus.BAD_REQUEST, details);
  }
}

export class NotFoundException extends BaseException {
  constructor(resource: string, identifier?: string | number) {
    const message = identifier
      ? `${resource} with identifier '${identifier}' not found`
      : `${resource} not found`;
    super(message, HttpStatus.NOT_FOUND);
  }
}

export class ConflictException extends BaseException {
  constructor(message: string, details?: unknown) {
    super(message, HttpStatus.CONFLICT, details);
  }
}

export class UnauthorizedException extends BaseException {
  constructor(message = "Unauthorized") {
    super(message, HttpStatus.UNAUTHORIZED);
  }
}

export class ForbiddenException extends BaseException {
  constructor(message = "Forbidden resource") {
    super(message, HttpStatus.FORBIDDEN);
  }
}

export class ValidationException extends BaseException {
  constructor(details: unknown) {
    super("Validation failed", HttpStatus.UNPROCESSABLE_ENTITY, details);
  }
}
