import type { Document, UpdateDocumentRequest } from '@repo/shared';
import axios, { AxiosError } from 'axios';

const api = axios.create({
  baseURL: `${import.meta.env.PUBLIC_SERVER_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  response => response,
  error => {
    const message =
      error instanceof AxiosError
        ? ((error.response?.data as { error?: string } | undefined)?.error ?? error.message)
        : 'Request failed';
    return Promise.reject(new Error(message));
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

export const updateDocument = async (id: string, body: UpdateDocumentRequest): Promise<Document> => {
  const { data } = await api.patch<Document>(`/documents/${id}`, body);
  return data;
};

export const deleteDocument = async (id: string): Promise<void> => {
  await api.delete(`/documents/${id}`);
};
