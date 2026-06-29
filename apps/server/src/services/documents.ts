import type { Document, CreateDocumentRequest, UpdateDocumentRequest } from "@google-docs/shared";
import { desc, eq } from "drizzle-orm";
import type { WebSocketServer } from "ws";
import { db } from "../db/index.ts";
import { documents } from "../db/schema.ts";
import { createAutomergeDocument } from "../automerge/repo.ts";

function toDocument(row: typeof documents.$inferSelect): Document {
  return {
    id: row.id,
    title: row.title,
    automergeUrl: row.automergeUrl,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function listDocuments(): Promise<Document[]> {
  const rows = await db.select().from(documents).orderBy(desc(documents.updatedAt));
  return rows.map(toDocument);
}

export async function getDocument(id: string): Promise<Document | null> {
  const [row] = await db.select().from(documents).where(eq(documents.id, id)).limit(1);
  return row ? toDocument(row) : null;
}

export async function createDocument(
  wss: WebSocketServer,
  body: CreateDocumentRequest,
): Promise<Document> {
  const automergeUrl = await createAutomergeDocument(wss);
  const [row] = await db
    .insert(documents)
    .values({
      title: body.title ?? "Untitled",
      automergeUrl,
    })
    .returning();
  return toDocument(row);
}

export async function updateDocument(
  id: string,
  body: UpdateDocumentRequest,
): Promise<Document | null> {
  const [row] = await db
    .update(documents)
    .set({
      ...(body.title !== undefined ? { title: body.title } : {}),
      updatedAt: new Date(),
    })
    .where(eq(documents.id, id))
    .returning();
  return row ? toDocument(row) : null;
}
