import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { ConfigService } from "@nestjs/config";
import helmet from "helmet";
import { json, urlencoded } from "express";
import type { NextFunction, Request, Response } from "express";
import { randomUUID } from "crypto";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  const httpAdapter = app.getHttpAdapter();
  httpAdapter.getInstance().set("trust proxy", 1);
  const maxBodySize = config.get<string>("MAX_BODY_SIZE") ?? "1mb";
  app.use(json({ limit: maxBodySize }));
  app.use(urlencoded({ extended: true, limit: maxBodySize }));

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'none'"],
          baseUri: ["'none'"],
          frameAncestors: ["'none'"],
          formAction: ["'self'"]
        }
      },
      frameguard: { action: "deny" },
      referrerPolicy: { policy: "no-referrer" },
      hsts: config.get<string>("FORCE_HTTPS") === "true"
    })
  );
  app.setGlobalPrefix("api");

  const nodeEnv = config.get<string>("NODE_ENV") ?? process.env.NODE_ENV ?? "development";
  const isProduction = nodeEnv === "production";

  const corsOrigin = config.get<string>("CORS_ORIGIN") ?? "";

  function normalizeOrigin(origin: string) {
    return origin.trim().replace(/\/$/, "");
  }

  function isLocalhostOrigin(origin: string) {
    try {
      const url = new URL(origin);
      return (
        (url.hostname === "localhost" || url.hostname === "127.0.0.1") &&
        (url.protocol === "http:" || url.protocol === "https:")
      );
    } catch {
      return false;
    }
  }

  const configuredOrigins = corsOrigin
    .split(",")
    .map(normalizeOrigin)
    .filter(Boolean);

  const allowAll = configuredOrigins.includes("*");
  const allowLocalhostWildcard =
    !isProduction &&
    (configuredOrigins.length === 0 || configuredOrigins.some(isLocalhostOrigin));

  const allowedOrigins = new Set(
    (configuredOrigins.length ? configuredOrigins : ["http://localhost:3000", "http://localhost:3001"]).map(
      normalizeOrigin
    )
  );

  app.enableCors({
    origin: allowAll
      ? true
      : (origin, callback) => {
          if (!origin) return callback(null, true);
          const normalized = normalizeOrigin(origin);
          if (allowedOrigins.has(normalized)) return callback(null, true);
          if (allowLocalhostWildcard && isLocalhostOrigin(normalized)) {
            return callback(null, true);
          }
          return callback(new Error("Not allowed by CORS"), false);
        },
    credentials: true
  });

  if (config.get<string>("FORCE_HTTPS") === "true") {
    app.use((req: Request, res: Response, next: NextFunction) => {
      const forwardedProto = req.headers["x-forwarded-proto"];
      const isSecure =
        req.secure || (typeof forwardedProto === "string" && forwardedProto.includes("https"));
      if (isSecure) {
        return next();
      }
      return res.redirect(301, `https://${req.headers.host}${req.url}`);
    });
  }

  app.use((req: Request, res: Response, next: NextFunction) => {
    const requestId = randomUUID();
    const startedAt = Date.now();
    res.setHeader("x-request-id", requestId);
    res.on("finish", () => {
      const duration = Date.now() - startedAt;
      console.log(
        `[${requestId}] ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`
      );
    });
    next();
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true
    })
  );

  const port = config.get<number>("PORT") ?? 4000;
  await app.listen(port);
}
bootstrap();
