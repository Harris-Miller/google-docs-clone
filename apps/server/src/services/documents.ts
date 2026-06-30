import type { CreateDocumentRequest, Document, UpdateDocumentRequest } from '@repo/shared';
import { EMPTY_DOC } from '@repo/shared';
import { desc, eq } from 'drizzle-orm';

import { db } from '../db/index.ts';
import { documents, documentVersions } from '../db/schema.ts';

export class DocumentVersionConflictError extends Error {
  constructor() {
    super('Document version conflict');
    this.name = 'DocumentVersionConflictError';
  }
}

const toDocument = (row: typeof documents.$inferSelect): Document => {
  return {
    content: row.content,
    createdAt: row.createdAt.toISOString(),
    id: row.id,
    title: row.title,
    updatedAt: row.updatedAt.toISOString(),
    version: row.version,
  };
};

const applyUpdate = (
  row: typeof documents.$inferSelect,
  body: UpdateDocumentRequest,
): Partial<typeof documents.$inferInsert> => {
  return {
    ...(body.title !== undefined ? { title: body.title } : {}),
    ...(body.content !== undefined ? { content: body.content } : {}),
    updatedAt: new Date(),
    version: row.version + 1,
  };
};

const archiveAndUpdate = async (
  id: string,
  body: UpdateDocumentRequest,
  expectedVersion?: number,
): Promise<Document | null> => {
  return await db.transaction(async tx => {
    const rows = await tx.select().from(documents).where(eq(documents.id, id)).for('update');

    if (rows.length === 0) {
      return null;
    }

    const [row] = rows;

    if (expectedVersion !== undefined && expectedVersion !== row.version) {
      throw new DocumentVersionConflictError();
    }

    await tx.insert(documentVersions).values({
      content: row.content,
      documentId: row.id,
      title: row.title,
      version: row.version,
    });

    const updatedRows = await tx.update(documents).set(applyUpdate(row, body)).where(eq(documents.id, id)).returning();

    const [updated] = updatedRows;
    return toDocument(updated);
  });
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
      content: body.content ?? EMPTY_DOC,
      title: body.title ?? 'Untitled',
    })
    .returning();
  return toDocument(row);
};

export const updateDocumentConditional = async (
  id: string,
  body: UpdateDocumentRequest,
  expectedVersion: number,
): Promise<Document | null> => {
  return await archiveAndUpdate(id, body, expectedVersion);
};

export const updateDocumentUnconditional = async (
  id: string,
  body: UpdateDocumentRequest,
): Promise<Document | null> => {
  return await archiveAndUpdate(id, body);
};

export const deleteDocument = async (id: string): Promise<boolean> => {
  const rows = await db.delete(documents).where(eq(documents.id, id)).returning({ id: documents.id });
  return rows.length > 0;
};

export const parseIfMatchVersion = (header: string | undefined): null | number => {
  if (header === undefined || header.trim() === '') {
    return null;
  }

  const trimmed = header.trim();
  const unquoted = trimmed.startsWith('"') && trimmed.endsWith('"') ? trimmed.slice(1, -1) : trimmed;
  const version = Number.parseInt(unquoted, 10);

  if (!Number.isInteger(version) || version < 1) {
    return null;
  }

  return version;
};
