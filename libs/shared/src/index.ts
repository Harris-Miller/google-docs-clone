export interface Document {
  content: string;
  createdAt: string;
  id: string;
  title: string;
  updatedAt: string;
  version: number;
}

export interface CreateDocumentRequest {
  content?: string;
  title?: string;
}

export interface UpdateDocumentRequest {
  content?: string;
  title?: string;
}

export interface CursorPresence {
  anchor: number;
  color: string;
  head: number;
  name: string;
  peerId: string;
  type: 'cursor';
}

export interface ServerToClientEvents {
  'document:updated': (doc: Document) => void;
}

export interface ClientToServerEvents {
  subscribe: (documentId: string) => void;
  unsubscribe: (documentId: string) => void;
}

export const API_BASE = '/api';
