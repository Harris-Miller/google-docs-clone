import { serve } from '@hono/node-server';
import makeDebug from 'debug';
import { migrate } from 'drizzle-orm/postgres-js/migrator';

import type { Server as HttpServer } from 'node:http';

import { db } from './db/index.ts';
import { initRealtime } from './realtime/io.ts';
import { createApp } from './routes/api.ts';

const debug = makeDebug('server');

const port = Number(process.env.PORT);

if (Number.isNaN(port)) {
  throw new Error(`process.env.PORT is not a number: ${process.env.PORT}. Unable to start server.`);
}

await migrate(db, { migrationsFolder: './drizzle' });

const app = createApp();

const server = serve(
  {
    fetch: app.fetch,
    port,
  },
  info => {
    debug(`Server listening on http://localhost:${info.port}`);
  },
);

initRealtime(server as HttpServer);
