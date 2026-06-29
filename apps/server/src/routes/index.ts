import type { CreateDocumentRequest, UpdateDocumentRequest } from '@repo/shared';
import makeDebug from 'debug';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { HTTPException } from 'hono/http-exception';
import type { WebSocketServer } from 'ws';

import { createDocument, getDocument, listDocuments, updateDocument } from '../services/documents.ts';

const debug = makeDebug('routes');

export const createApiRoutes = (wss: WebSocketServer) => {
  const api = new Hono();

  api.get('/documents', async c => {
    const docs = await listDocuments();
    return c.json(docs);
  });

  api.get('/documents/:id', async c => {
    const doc = await getDocument(c.req.param('id'));
    if (!doc) {
      throw new HTTPException(404, { message: 'Document not found' });
    }
    return c.json(doc);
  });

  api.post('/documents', async c => {
    const body = (await c.req.json().catch(() => ({}))) as CreateDocumentRequest;
    const doc = await createDocument(wss, body);
    return c.json(doc, 201);
  });

  api.patch('/documents/:id', async c => {
    const body: UpdateDocumentRequest = await c.req.json();
    const doc = await updateDocument(c.req.param('id'), body);
    if (!doc) {
      throw new HTTPException(404, { message: 'Document not found' });
    }
    return c.json(doc);
  });

  return api;
};

export const createApp = (wss: WebSocketServer) => {
  const app = new Hono();

  app.use(
    '*',
    cors({
      allowMethods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
      origin: process.env.CORS_ORIGIN ?? '*',
    }),
  );

  app.get('/health', c => c.json({ status: 'ok' }));

  app.route('/api', createApiRoutes(wss));

  app.onError((err, c) => {
    if (err instanceof HTTPException) {
      return c.json({ error: err.message }, err.status);
    }
    debug(err);
    return c.json({ error: 'Internal server error' }, 500);
  });

  return app;
};
