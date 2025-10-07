import { z } from "zod";

export const environmentSchema = z.object({
  // App
  NODE_ENV: z.enum(["development", "production", "test", "staging"]).default("development"),
  PORT: z.string().default("3000"),
  LOGGER_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),

  // Database
  DB_HOST: z.string().default("localhost"),
  DB_PORT: z.string().default("5432"),
  DB_USERNAME: z.string().default("postgres"),
  DB_PASSWORD: z.string().default("postgres"),
  DB_DATABASE: z.string().default("nestjs_template"),
  DB_SYNCHRONIZE: z.string().default("false"),
  DB_LOGGING: z.string().default("false"),

  // Redis
  REDIS_HOST: z.string().default("localhost"),
  REDIS_PORT: z.string().default("6379"),
  REDIS_PASSWORD: z.string().optional(),
  REDIS_DB: z.string().default("0"),

  // JWT
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default("1d"),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),

  // MinIO / S3
  MINIO_ENDPOINT: z.string().default("localhost"),
  MINIO_PORT: z.string().default("9000"),
  MINIO_ACCESS_KEY: z.string().default("minioadmin"),
  MINIO_SECRET_KEY: z.string().default("minioadmin"),
  MINIO_USE_SSL: z.string().default("false"),
  MINIO_BUCKET: z.string().default("uploads"),

  // Email
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.string().default("587"),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
  SMTP_FROM: z.string().email().default("noreply@example.com"),

  // Rate Limiting
  THROTTLE_TTL: z.string().default("60"),
  THROTTLE_LIMIT: z.string().default("10"),

  // CORS
  CORS_ORIGIN: z.string().default("*"),

  // API
  API_PREFIX: z.string().default("api"),
  API_VERSION: z.string().default("v1"),

  // Monitoring (optional)
  SENTRY_DSN: z.string().optional(),

  // Feature Flags
  ENABLE_SWAGGER: z.string().default("true"),
  ENABLE_EXPERIMENTAL_COREPACK: z.string().default("1"),
});

export type Environment = z.infer<typeof environmentSchema>;

export function validateEnvironment(config: Record<string, unknown>): Environment {
  const result = environmentSchema.safeParse(config);

  if (!result.success) {
    const errors = result.error.issues.map(
      (err) => `${err.path.join(".")}: ${err.message}`,
    );
    throw new Error(
      `Environment validation failed:\n${errors.join("\n")}`,
    );
  }

  return result.data;
}
