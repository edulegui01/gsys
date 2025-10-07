import { ValidationPipe, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory, Reflector } from "@nestjs/core";
import {
  FastifyAdapter,
  NestFastifyApplication,
} from "@nestjs/platform-fastify";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import helmet from "helmet";

import { AppModule } from "@/app/app.module";
import { HttpExceptionFilter } from "@/shared/filters/http-exception.filter";
import { JwtAuthGuard } from "@/shared/guards/jwt-auth.guard";
import { RolesGuard } from "@/shared/guards/roles.guard";

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ logger: false }),
  );

  const configService = app.get(ConfigService);
  const logger = app.get(Logger);

  // Security
  await app.register(helmet as never, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: [`'self'`],
        styleSrc: [`'self'`, `'unsafe-inline'`],
        imgSrc: [`'self'`, "data:", "validator.swagger.io"],
        scriptSrc: [`'self'`, `https: 'unsafe-inline'`],
      },
    },
  });

  // CORS
  const corsOrigin = configService.get<string>("app.corsOrigin", "*");
  app.enableCors({
    origin: corsOrigin,
    credentials: true,
  });

  // Global prefix
  const apiPrefix = configService.get<string>("app.apiPrefix", "api");
  app.setGlobalPrefix(apiPrefix);

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Global exception filter
  app.useGlobalFilters(new HttpExceptionFilter(logger));

  // Global guards
  const reflector = app.get(Reflector);
  app.useGlobalGuards(new JwtAuthGuard(reflector), new RolesGuard(reflector));

  // Swagger documentation
  const enableSwagger = configService.get<boolean>("app.enableSwagger", true);
  if (enableSwagger) {
    const config = new DocumentBuilder()
      .setTitle("NestJS Service Template API")
      .setDescription(
        "Production-ready NestJS service template with authentication, caching, file storage, and more",
      )
      .setVersion("1.0")
      .addBearerAuth()
      .addTag("Authentication", "Authentication endpoints")
      .addTag("Health", "Health check endpoints")
      .addTag("Users", "User management endpoints")
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup(`${apiPrefix}/docs`, app, document, {
      swaggerOptions: {
        persistAuthorization: true,
      },
    });

    logger.log(`Swagger documentation available at /${apiPrefix}/docs`);
  }

  const port = configService.get<number>("app.port", 3000);
  await app.listen(port, "0.0.0.0");

  logger.log(`App is ready and listening on port ${port} 🚀`);
  logger.log(`Environment: ${configService.get("app.nodeEnv")}`);
}

bootstrap().catch(handleError);

function handleError(error: unknown) {
  // eslint-disable-next-line no-console
  console.error(error);
  // eslint-disable-next-line unicorn/no-process-exit
  process.exit(1);
}

process.on("uncaughtException", handleError);
