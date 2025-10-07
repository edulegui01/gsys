import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Reflector } from "@nestjs/core";

import { IS_PUBLIC_KEY } from "../decorators/public.decorator";
import { API_KEY_NOT_REQUIRED } from "../decorators/api-key.decorator";

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(
    private readonly configService: ConfigService,
    private readonly reflector: Reflector,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    // Check if endpoint is public
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    // Check if API key is not required for this endpoint
    const apiKeyNotRequired = this.reflector.getAllAndOverride<boolean>(
      API_KEY_NOT_REQUIRED,
      [context.getHandler(), context.getClass()],
    );

    if (apiKeyNotRequired) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const apiKey = request.headers["x-api-key"];
    const validApiKey = this.configService.get<string>("API_KEY");

    // If no API key is configured, skip validation
    if (!validApiKey) {
      return true;
    }

    if (!apiKey || apiKey !== validApiKey) {
      throw new UnauthorizedException("Invalid or missing API key");
    }

    return true;
  }
}
