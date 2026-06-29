import type { AutomergeUrl } from '@automerge/automerge-repo';

export interface Document {
  automergeUrl: AutomergeUrl;
  createdAt: string;
  id: string;
  title: string;
  updatedAt: string;
}

export interface CreateDocumentRequest {
  title?: string;
}

export interface UpdateDocumentRequest {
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
