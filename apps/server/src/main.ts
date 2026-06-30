import { serve } from '@hono/node-server';
import { migrate } from 'drizzle-orm/postgres-js/migrator';

import type { Server as HttpServer } from 'node:http';

import { db } from './db/index.ts';
import { logger } from './logger.ts';
import { shutdownTelemetry } from './otel.ts';
import { initRealtime } from './realtime/io.ts';
import { createApp } from './routes/api.ts';

const port = Number(process.env.PORT);

if (Number.isNaN(port)) {
  throw new Error(`process.env.PORT is not a number: ${process.env.PORT}. Unable to start server.`);
}

logger.info('Running database migrations');
await migrate(db, { migrationsFolder: './drizzle' });
logger.info('Database migrations complete');

const shutdown = async (signal: string): Promise<void> => {
  logger.withMetadata({ signal }).info('Shutting down');
  await shutdownTelemetry();
  process.exit(0);
};

const handleShutdown = (signal: string): void => {
  shutdown(signal).catch((error: unknown) => {
    logger.withError(error).error('Error during shutdown');
    process.exit(1);
  });
};

process.on('SIGINT', () => {
  handleShutdown('SIGINT');
});

process.on('SIGTERM', () => {
  handleShutdown('SIGTERM');
});

const app = createApp();

const server = serve(
  {
    fetch: app.fetch,
    port,
  },
  info => {
    logger.withMetadata({ port: info.port }).info('Server listening');
  },
);

await initRealtime(server as HttpServer);
