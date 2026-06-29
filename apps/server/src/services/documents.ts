import type { CreateDocumentRequest, Document, UpdateDocumentRequest } from '@repo/shared';
import { desc, eq } from 'drizzle-orm';

import { db } from '../db/index.ts';
import { documents } from '../db/schema.ts';

const toDocument = (row: typeof documents.$inferSelect): Document => {
  return {
    content: row.content,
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
  const rows = await db.select().from(documents).where(eq(documents.id, id)).limit(1);
  if (rows.length === 0) {
    return null;
  }
  const [row] = rows;
  return toDocument(row);
};

export const createDocument = async (body: CreateDocumentRequest): Promise<Document> => {
  const [row] = await db
    .insert(documents)
    .values({
      content: body.content ?? '',
      title: body.title ?? 'Untitled',
    })
    .returning();
  return toDocument(row);
};

export const updateDocument = async (id: string, body: UpdateDocumentRequest): Promise<Document | null> => {
  const rows = await db
    .update(documents)
    .set({
      ...(body.title !== undefined ? { title: body.title } : {}),
      ...(body.content !== undefined ? { content: body.content } : {}),
      updatedAt: new Date(),
    })
    .where(eq(documents.id, id))
    .returning();
  if (rows.length === 0) {
    return null;
  }
  const [row] = rows;
  return toDocument(row);
};

export const deleteDocument = async (id: string): Promise<boolean> => {
  const rows = await db.delete(documents).where(eq(documents.id, id)).returning({ id: documents.id });
  return rows.length > 0;
};
