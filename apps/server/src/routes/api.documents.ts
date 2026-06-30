import type { CreateDocumentRequest, UpdateDocumentRequest } from '@repo/shared';
import { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';

import { logger } from '../logger.ts';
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
    logger.withMetadata({ count: docs.length }).debug('Listed documents');
    return c.json(docs);
  });

  api.get('/documents/:id', async c => {
    const documentId = c.req.param('id');
    const doc = await getDocument(documentId);
    if (!doc) {
      logger.withMetadata({ documentId }).warn('Document not found');
      throw new HTTPException(404, { message: 'Document not found' });
    }
    logger.withMetadata({ documentId, version: doc.version }).debug('Fetched document');
    return c.json(doc);
  });

  api.post('/documents', async c => {
    const body = (await c.req.json().catch(() => ({}))) as CreateDocumentRequest;
    const doc = await createDocument(body);
    logger.withMetadata({ documentId: doc.id, title: doc.title }).info('Created document');
    return c.json(doc, 201);
  });

  api.patch('/documents/:id', async c => {
    const documentId = c.req.param('id');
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
      const doc = await updateDocumentConditional(documentId, body, expectedVersion);
      if (!doc) {
        logger.withMetadata({ documentId }).warn('Document not found');
        throw new HTTPException(404, { message: 'Document not found' });
      }
      logger
        .withMetadata({ documentId: doc.id, expectedVersion, version: doc.version })
        .info('Updated document (conditional)');
      broadcastDocumentUpdate(doc, c.req.header('X-Socket-Id'));
      return c.json(doc);
    } catch (error) {
      if (error instanceof DocumentVersionConflictError) {
        logger.withMetadata({ documentId, expectedVersion }).warn('Document version conflict');
        throw new HTTPException(412, { message: 'Document version conflict' });
      }
      throw error;
    }
  });

  api.put('/documents/:id', async c => {
    const documentId = c.req.param('id');
    const body: UpdateDocumentRequest = await c.req.json();
    const doc = await updateDocumentUnconditional(documentId, body);
    if (!doc) {
      logger.withMetadata({ documentId }).warn('Document not found');
      throw new HTTPException(404, { message: 'Document not found' });
    }
    logger.withMetadata({ documentId: doc.id, version: doc.version }).info('Updated document (unconditional)');
    broadcastDocumentUpdate(doc, c.req.header('X-Socket-Id'));
    return c.json(doc);
  });

  api.delete('/documents/:id', async c => {
    const documentId = c.req.param('id');
    const deleted = await deleteDocument(documentId);
    if (!deleted) {
      logger.withMetadata({ documentId }).warn('Document not found');
      throw new HTTPException(404, { message: 'Document not found' });
    }
    logger.withMetadata({ documentId }).info('Deleted document');
    return c.body(null, 204);
  });

  return api;
};
