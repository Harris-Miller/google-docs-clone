import type { JSONContent } from '@repo/shared';
import { EMPTY_DOC } from '@repo/shared';
import { integer, jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

export const documents = pgTable('documents', {
  content: jsonb('content').$type<JSONContent>().notNull().default(EMPTY_DOC),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  id: uuid('id').primaryKey().defaultRandom(),
  title: text('title').notNull().default('Untitled'),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  version: integer('version').notNull().default(1),
});

export const documentVersions = pgTable(
  'document_versions',
  {
    content: jsonb('content').$type<JSONContent>().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    documentId: uuid('document_id')
      .notNull()
      .references(() => documents.id, { onDelete: 'cascade' }),
    id: uuid('id').primaryKey().defaultRandom(),
    title: text('title').notNull(),
    version: integer('version').notNull(),
  },
  table => [uniqueIndex('document_versions_document_id_version_idx').on(table.documentId, table.version)],
);

export type DocumentRow = typeof documents.$inferSelect;
export type NewDocumentRow = typeof documents.$inferInsert;
export type DocumentVersionRow = typeof documentVersions.$inferSelect;
