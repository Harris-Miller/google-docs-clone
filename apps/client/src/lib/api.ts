import type { Document, UpdateDocumentRequest } from '@repo/shared';
import axios, { AxiosError } from 'axios';

const api = axios.create({
  baseURL: `${import.meta.env.PUBLIC_SERVER_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
});

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export const isDocumentVersionConflict = (error: unknown): error is ApiError => {
  return error instanceof ApiError && error.status === 412;
};

api.interceptors.response.use(
  response => response,
  error => {
    if (error instanceof AxiosError) {
      const status = error.response?.status ?? 0;
      const message = (error.response?.data as { error?: string } | undefined)?.error ?? error.message;
      return Promise.reject(new ApiError(message, status));
    }
    return Promise.reject(new Error('Request failed'));
  },
);

export const fetchDocuments = async (): Promise<Document[]> => {
  const { data } = await api.get<Document[]>('/documents');
  return data;
};

export const fetchDocument = async (id: string): Promise<Document> => {
  const { data } = await api.get<Document>(`/documents/${id}`);
  return data;
};

export const createDocument = async (title?: string): Promise<Document> => {
  const { data } = await api.post<Document>('/documents', { title });
  return data;
};

export const updateDocument = async (id: string, body: UpdateDocumentRequest, version: number): Promise<Document> => {
  const { data } = await api.patch<Document>(`/documents/${id}`, body, {
    headers: { 'If-Match': String(version) },
  });
  return data;
};

export const replaceDocument = async (id: string, body: UpdateDocumentRequest): Promise<Document> => {
  const { data } = await api.put<Document>(`/documents/${id}`, body);
  return data;
};

export const deleteDocument = async (id: string): Promise<void> => {
  await api.delete(`/documents/${id}`);
};
