import { Module, OnModuleInit } from "@nestjs/common";
import { plugin } from "@promster/fastify";
import { INestApplication } from "@nestjs/common";

@Module({})
export class MetricsModule implements OnModuleInit {
  constructor() {}

  async onModuleInit() {
    // Metrics will be initialized in main.ts
  }

  static async setup(app: INestApplication): Promise<void> {
    const fastifyInstance = app.getHttpAdapter().getInstance();

    await fastifyInstance.register(plugin, {
      options: {
        normalizePath: true,
      },
    });
  }
}
