import { Processor, Process } from "@nestjs/bull";
import { Logger } from "@nestjs/common";
import { Job } from "bullmq";

export interface ExampleJobData {
  userId: string;
  action: string;
}

@Processor("example-queue")
export class ExampleProcessor {
  private readonly logger = new Logger(ExampleProcessor.name);

  @Process("send-welcome-email")
  async handleWelcomeEmail(job: Job<ExampleJobData>) {
    this.logger.log(`Processing welcome email for user: ${job.data.userId}`);

    // Simulate email sending
    await new Promise((resolve) => setTimeout(resolve, 2000));

    this.logger.log(`Welcome email sent to user: ${job.data.userId}`);
    return { success: true };
  }

  @Process("process-data")
  async handleDataProcessing(job: Job<ExampleJobData>) {
    this.logger.log(`Processing data for: ${job.data.action}`);

    // Your processing logic here
    await new Promise((resolve) => setTimeout(resolve, 1000));

    this.logger.log(`Data processing completed for: ${job.data.action}`);
    return { processed: true };
  }
}
