import { httpInstrumentationMiddleware } from '@hono/otel';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { HTTPException } from 'hono/http-exception';

import { logger } from '../logger.ts';
import { isTelemetryEnabled } from '../otel.ts';

import { createDocumentsRoutes } from './api.documents.ts';

export const createApp = () => {
  const app = new Hono();

  if (isTelemetryEnabled()) {
    app.use(
      '*',
      httpInstrumentationMiddleware({
        captureRequestHeaders: ['user-agent', 'x-socket-id'],
        serviceName: process.env.OTEL_SERVICE_NAME ?? 'google-docs-server',
        serviceVersion: process.env.npm_package_version ?? '0.0.0',
      }),
    );
  }

  app.use(
    '*',
    cors({
      allowHeaders: ['Content-Type', 'If-Match', 'X-Socket-Id'],
      allowMethods: ['DELETE', 'GET', 'PATCH', 'POST', 'PUT', 'OPTIONS'],
      // TODO: Make this more secure
      origin: process.env.CORS_ORIGIN ?? '*',
    }),
  );

  app.get('/health', c => c.json({ status: 'ok' }));

  app.route('/api', createDocumentsRoutes());

  app.onError((err, c) => {
    if (err instanceof HTTPException) {
      logger.withMetadata({ method: c.req.method, path: c.req.path, status: err.status }).debug('HTTP exception');
      return c.json({ error: err.message }, err.status);
    }
    logger.withError(err).withMetadata({ method: c.req.method, path: c.req.path }).error('Unhandled request error');
    return c.json({ error: 'Internal server error' }, 500);
  });

  return app;
};
