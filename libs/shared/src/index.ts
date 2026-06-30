import type { JSONContent } from '@tiptap/core';

export type { JSONContent };

export const EMPTY_DOC: JSONContent = { content: [], type: 'doc' };

export interface Document {
  content: JSONContent;
  createdAt: string;
  id: string;
  title: string;
  updatedAt: string;
  version: number;
}

export interface CreateDocumentRequest {
  content?: JSONContent;
  title?: string;
}

export interface UpdateDocumentRequest {
  content?: JSONContent;
  title?: string;
}

export interface ServerToClientEvents {
  'document:updated': (doc: Document) => void;
}

export interface ClientToServerEvents {
  subscribe: (documentId: string) => void;
  unsubscribe: (documentId: string) => void;
}

export const API_BASE = '/api';
