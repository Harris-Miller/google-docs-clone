import { serve } from '@hono/node-server';
import makeDebug from 'debug';
import { migrate } from 'drizzle-orm/postgres-js/migrator';

import { db } from './db/index.ts';
import { createApp } from './routes/index.ts';

const debug = makeDebug('server');

const port = Number(process.env.PORT ?? 3000);

await migrate(db, { migrationsFolder: './drizzle' });

const app = createApp();

serve(
  {
    fetch: app.fetch,
    port,
  },
  info => {
    debug(`Server listening on http://localhost:${info.port}`);
  },
);
