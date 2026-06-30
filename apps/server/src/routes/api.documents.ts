import type { CreateDocumentRequest, UpdateDocumentRequest } from '@repo/shared';
import { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';

import { broadcastDocumentUpdate } from '../realtime/io.ts';
import {
  createDocument,
  deleteDocument,
  DocumentVersionConflictError,
  getDocument,
  listDocuments,
  parseIfMatchVersion,
  updateDocumentConditional,
  updateDocumentUnconditional,
} from '../services/documents.ts';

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
    const ifMatchHeader = c.req.header('If-Match');
    if (ifMatchHeader === undefined || ifMatchHeader.trim() === '') {
      throw new HTTPException(428, { message: 'If-Match header is required' });
    }

    const expectedVersion = parseIfMatchVersion(ifMatchHeader);
    if (expectedVersion === null) {
      throw new HTTPException(400, { message: 'Invalid If-Match header' });
    }

    const body: UpdateDocumentRequest = await c.req.json();

    try {
      const doc = await updateDocumentConditional(c.req.param('id'), body, expectedVersion);
      if (!doc) {
        throw new HTTPException(404, { message: 'Document not found' });
      }
      broadcastDocumentUpdate(doc, c.req.header('X-Socket-Id'));
      return c.json(doc);
    } catch (error) {
      if (error instanceof DocumentVersionConflictError) {
        throw new HTTPException(412, { message: 'Document version conflict' });
      }
      throw error;
    }
  });

  api.put('/documents/:id', async c => {
    const body: UpdateDocumentRequest = await c.req.json();
    const doc = await updateDocumentUnconditional(c.req.param('id'), body);
    if (!doc) {
      throw new HTTPException(404, { message: 'Document not found' });
    }
    broadcastDocumentUpdate(doc, c.req.header('X-Socket-Id'));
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
