// Application entry point: bootstraps the NestJS API server, wires up global
// security/validation middleware, and starts listening for HTTP requests.

import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { AppModule } from './app.module';

// Known placeholder secret values from .env.example / local dev setup. If the
// app is started in production while these are still in place, it means the
// real secrets were never configured, so we must refuse to boot.
const DEV_SECRET_MARKERS = ['dev-access-secret-change-me', 'dev-refresh-secret-change-me'];

// Guards against accidentally deploying to production with missing or
// default JWT secrets, which would make access/refresh tokens forgeable.
// No-ops outside of production so local/dev/test environments are unaffected.
function assertProductionSecretsAreSafe() {
  if (process.env.NODE_ENV !== 'production') return;
  const usingDevSecret = [process.env.JWT_ACCESS_SECRET, process.env.JWT_REFRESH_SECRET].some(
    (secret) => !secret || DEV_SECRET_MARKERS.includes(secret),
  );
  if (usingDevSecret) {
    throw new Error(
      'Refusing to start in production with a default/missing JWT secret. Set JWT_ACCESS_SECRET and JWT_REFRESH_SECRET to strong random values.',
    );
  }
}

// Creates and configures the Nest application, then starts the HTTP listener.
async function bootstrap() {
  assertProductionSecretsAreSafe();

  const app = await NestFactory.create(AppModule);
  // Sets common security-related HTTP headers (CSP, HSTS, etc.) on every response.
  app.use(helmet());

  // CORS is restricted to an explicit allowlist when CORS_ORIGINS is set (comma-separated);
  // otherwise all origins are allowed (useful for local development).
  const allowedOrigins = process.env.CORS_ORIGINS?.split(',').map((origin) => origin.trim());
  app.enableCors({ origin: allowedOrigins && allowedOrigins.length > 0 ? allowedOrigins : true });

  // All routes are served under /api.
  app.setGlobalPrefix('api');
  // Global request validation: strips unknown properties, rejects requests containing
  // properties not declared on the DTO, and auto-transforms payloads/query params to
  // their DTO types (including implicit conversion, e.g. query strings to numbers/booleans).
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  await app.listen(process.env.PORT ?? 3000);
  Logger.log(`PrepStation API listening on port ${process.env.PORT ?? 3000}`, 'Bootstrap');
}
bootstrap();
