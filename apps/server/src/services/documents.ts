import type { AutomergeUrl } from '@automerge/automerge-repo';
import type { CreateDocumentRequest, Document, UpdateDocumentRequest } from '@repo/shared';
import { desc, eq } from 'drizzle-orm';
import type { WebSocketServer } from 'ws';

import { createAutomergeDocument } from '../automerge/repo.ts';
import { db } from '../db/index.ts';
import { documents } from '../db/schema.ts';

const toDocument = (row: typeof documents.$inferSelect): Document => {
  return {
    automergeUrl: row.automergeUrl as AutomergeUrl,
    createdAt: row.createdAt.toISOString(),
    id: row.id,
    title: row.title,
    updatedAt: row.updatedAt.toISOString(),
  };
};

export const listDocuments = async (): Promise<Document[]> => {
  const rows = await db.select().from(documents).orderBy(desc(documents.updatedAt));
  return rows.map(toDocument);
};

export const getDocument = async (id: string): Promise<Document | null> => {
  const [row] = await db.select().from(documents).where(eq(documents.id, id)).limit(1);
  return toDocument(row);
};

export const createDocument = async (wss: WebSocketServer, body: CreateDocumentRequest): Promise<Document> => {
  const automergeUrl = await createAutomergeDocument(wss);
  const [row] = await db
    .insert(documents)
    .values({
      automergeUrl,
      title: body.title ?? 'Untitled',
    })
    .returning();
  return toDocument(row);
};

export const updateDocument = async (id: string, body: UpdateDocumentRequest): Promise<Document | null> => {
  const [row] = await db
    .update(documents)
    .set({
      ...(body.title !== undefined ? { title: body.title } : {}),
      updatedAt: new Date(),
    })
    .where(eq(documents.id, id))
    .returning();
  return toDocument(row);
};
