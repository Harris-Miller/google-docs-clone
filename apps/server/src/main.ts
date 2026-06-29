import { serve } from '@hono/node-server';
import makeDebug from 'debug';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { WebSocketServer } from 'ws';

import type { IncomingMessage } from 'node:http';
import { createServer } from 'node:http';
import type Stream from 'node:stream';

import { getRepo } from './automerge/repo.ts';
import { db } from './db/index.ts';
import { createApp } from './routes/index.ts';

const debug = makeDebug('server');

const port = Number(process.env.PORT ?? 3001);

await migrate(db, { migrationsFolder: './drizzle' });

const wss = new WebSocketServer({ noServer: true });
const app = createApp(wss);

await getRepo(wss);

const server = serve(
  {
    createServer,
    fetch: app.fetch,
    port,
  },
  info => {
    debug(`Server listening on http://localhost:${info.port}`);
  },
);

server.on('upgrade', (request: IncomingMessage, socket: Stream.Duplex, head: Buffer) => {
  wss.handleUpgrade(request, socket, head, ws => {
    wss.emit('connection', ws, request);
  });
});
