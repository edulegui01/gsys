import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { ThrottlerModule } from "@nestjs/throttler";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard } from "@nestjs/throttler";
import { RedisModule } from "@nestjs-modules/ioredis";

import { HealthModule } from "@/app/health/health.module";
import { LoggerModule } from "@/shared/logger/logger.module";
import { DatabaseModule } from "@/shared/database/database.module";
import { CacheModule } from "@/shared/cache/cache.module";
import { StorageModule } from "@/shared/storage/storage.module";
import { EmailModule } from "@/shared/email/email.module";
import { QueueModule } from "@/shared/queue/queue.module";
import { TasksModule } from "@/shared/tasks/tasks.module";
import { UserModule } from "@/contexts/users/user.module";
import { AuthModule } from "@/contexts/auth/auth.module";

import { validateEnvironment } from "@/shared/config/env.validation";
import {
  databaseConfig,
  redisConfig,
  jwtConfig,
  minioConfig,
  smtpConfig,
  appConfig,
} from "@/shared/config/configuration";

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      validate: validateEnvironment,
      load: [
        databaseConfig,
        redisConfig,
        jwtConfig,
        minioConfig,
        smtpConfig,
        appConfig,
      ],
    }),

    // Rate Limiting
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 60 seconds
        limit: 10, // 10 requests
      },
    ]),

    // Redis
    RedisModule.forRootAsync({
      useFactory: (configService: ConfigService) => ({
        type: "single",
        url: `redis://${configService.get("redis.host")}:${configService.get("redis.port")}`,
        options: {
          password: configService.get("redis.password"),
          db: configService.get("redis.db"),
        },
      }),
      inject: [ConfigService],
    }),

    // Core Modules
    LoggerModule,
    DatabaseModule,
    CacheModule,
    StorageModule,
    EmailModule,
    QueueModule,
    TasksModule,

    // Feature Modules
    HealthModule,
    AuthModule,
    UserModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
