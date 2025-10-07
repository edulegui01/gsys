import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleDailyCleanup() {
    this.logger.log("Running daily cleanup task");
    // Your cleanup logic here
  }

  @Cron(CronExpression.EVERY_HOUR)
  async handleHourlySync() {
    this.logger.log("Running hourly synchronization");
    // Your sync logic here
  }

  @Cron("0 */15 * * * *") // Every 15 minutes
  async handleHealthCheck() {
    this.logger.debug("Running health check");
    // Your health check logic
  }
}
