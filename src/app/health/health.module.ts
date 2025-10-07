import { Module } from "@nestjs/common";

import { StorageModule } from "@/shared/storage/storage.module";

import { HealthController } from "./api/health.controller";

@Module({
  imports: [StorageModule],
  controllers: [HealthController],
})
export class HealthModule {}
