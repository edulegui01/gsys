import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";

import { minioConfig } from "@/shared/config/configuration";

import { StorageService } from "./storage.service";

@Module({
  imports: [ConfigModule.forFeature(minioConfig)],
  providers: [StorageService],
  exports: [StorageService],
})
export class StorageModule {}
