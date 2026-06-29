import type { CreateDocumentRequest, UpdateDocumentRequest } from '@repo/shared';
import makeDebug from 'debug';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { HTTPException } from 'hono/http-exception';

import { createDocument, deleteDocument, getDocument, listDocuments, updateDocument } from '../services/documents.ts';

const debug = makeDebug('routes');

export const createApiRoutes = () => {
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
    const doc = await createDocument(body);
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

  api.delete('/documents/:id', async c => {
    const deleted = await deleteDocument(c.req.param('id'));
    if (!deleted) {
      throw new HTTPException(404, { message: 'Document not found' });
    }
    return c.body(null, 204);
  });

  return api;
};

export const createApp = () => {
  const app = new Hono();

  app.use(
    '*',
    cors({
      allowMethods: ['DELETE', 'GET', 'PATCH', 'POST', 'OPTIONS'],
      origin: process.env.CORS_ORIGIN ?? '*',
    }),
  );

  app.get('/health', c => c.json({ status: 'ok' }));

  app.route('/api', createApiRoutes());

  app.onError((err, c) => {
    if (err instanceof HTTPException) {
      return c.json({ error: err.message }, err.status);
    }
    debug(err);
    return c.json({ error: 'Internal server error' }, 500);
  });

  return app;
};
