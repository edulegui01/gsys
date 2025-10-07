import { Controller, Get, Header } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiExcludeEndpoint } from "@nestjs/swagger";
import { getSummary, getContentType } from "@promster/metrics";

import { Public } from "@/shared/decorators/public.decorator";

@ApiTags("Metrics")
@Controller("metrics")
export class MetricsController {
  @Public()
  @Get()
  @Header("Content-Type", getContentType())
  @ApiExcludeEndpoint()
  @ApiOperation({ summary: "Prometheus metrics endpoint" })
  async getMetrics(): Promise<string> {
    return getSummary();
  }
}
