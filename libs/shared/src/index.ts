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

export const API_BASE = '/api';
