export interface Document {
  id: string;
  title: string;
  automergeUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDocumentRequest {
  title?: string;
}

export interface UpdateDocumentRequest {
  title?: string;
}

export interface CursorPresence {
  type: "cursor";
  peerId: string;
  name: string;
  color: string;
  head: number;
  anchor: number;
}

export const API_BASE = "/api";
