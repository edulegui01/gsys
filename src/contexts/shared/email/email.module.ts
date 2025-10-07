import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";

import { smtpConfig } from "@/shared/config/configuration";

import { EmailService } from "./email.service";

@Module({
  imports: [ConfigModule.forFeature(smtpConfig)],
  providers: [EmailService],
  exports: [EmailService],
})
export class EmailModule {}
