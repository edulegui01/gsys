import { Params } from "nestjs-pino";
import { v4 as uuidv4 } from "uuid";

export const loggerConfig: Params = {
  pinoHttp: {
    genReqId: () => uuidv4(),
    level: process.env.LOGGER_LEVEL || "info",
    transport:
      process.env.NODE_ENV !== "production"
        ? {
            target: "pino-pretty",
            options: {
              colorize: true,
              singleLine: true,
              translateTime: "SYS:standard",
              ignore: "pid,hostname",
            },
          }
        : undefined,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url,
          headers: {
            host: req.headers.host,
            "user-agent": req.headers["user-agent"],
            "content-type": req.headers["content-type"],
          },
          remoteAddress: req.remoteAddress,
          remotePort: req.remotePort,
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
          headers: {
            "content-type": res.getHeader("content-type"),
          },
        };
      },
    },
    customProps: () => ({
      context: "HTTP",
    }),
    autoLogging: {
      ignore: (req) => req.url === "/health" || req.url === "/api/health",
    },
  },
};
