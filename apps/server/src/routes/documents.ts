import type { CreateDocumentRequest, UpdateDocumentRequest } from '@repo/shared';
import { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';

import { createDocument, deleteDocument, getDocument, listDocuments, updateDocument } from '../services/documents.ts';

export const createDocumentsRoutes = () => {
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
