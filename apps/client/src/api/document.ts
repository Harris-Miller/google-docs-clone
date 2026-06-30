import type { Document, JSONContent, UpdateDocumentRequest } from '@repo/shared';
import { mutationOptions, queryOptions } from '@tanstack/react-query';

import { api, ApiError } from './api.utils';
import { socket } from './socket';

export const documentQueryKeys = {
  all: ['documents'] as const,
  detail: (id: string) => ['document', id] as const,
};

export const isDocumentVersionConflict = (error: unknown): error is ApiError => {
  return error instanceof ApiError && error.status === 412;
};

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

const socketIdHeader = (): Record<string, string> => {
  return socket.id != null && socket.id !== '' ? { 'X-Socket-Id': socket.id } : {};
};

export const updateDocument = async (id: string, body: UpdateDocumentRequest, version: number): Promise<Document> => {
  const { data } = await api.patch<Document>(`/documents/${id}`, body, {
    headers: { 'If-Match': String(version), ...socketIdHeader() },
  });
  return data;
};

export const replaceDocument = async (id: string, body: UpdateDocumentRequest): Promise<Document> => {
  const { data } = await api.put<Document>(`/documents/${id}`, body, {
    headers: socketIdHeader(),
  });
  return data;
};

export const deleteDocument = async (id: string): Promise<void> => {
  await api.delete(`/documents/${id}`);
};

export const documentsQueryOptions = queryOptions({
  queryFn: fetchDocuments,
  queryKey: documentQueryKeys.all,
});

export const documentQueryOptions = (id: string) =>
  queryOptions({
    enabled: Boolean(id),
    queryFn: () => fetchDocument(id),
    queryKey: documentQueryKeys.detail(id),
  });

export interface UpdateDocumentVariables {
  content: JSONContent;
  title: string;
  version: number;
}

export const createDocumentMutationOptions = () =>
  mutationOptions({
    mutationFn: () => createDocument(),
    mutationKey: [...documentQueryKeys.all, 'create'] as const,
  });

export const deleteDocumentMutationOptions = (id: string) =>
  mutationOptions({
    mutationFn: () => deleteDocument(id),
    mutationKey: [...documentQueryKeys.detail(id), 'delete'] as const,
  });

export const updateDocumentMutationOptions = (id: string) =>
  mutationOptions({
    mutationFn: ({ content, title, version }: UpdateDocumentVariables) =>
      updateDocument(id, { content, title }, version),
    mutationKey: [...documentQueryKeys.detail(id), 'update'] as const,
  });

export const reloadDocumentMutationOptions = (id: string) =>
  mutationOptions({
    mutationFn: () => fetchDocument(id),
    mutationKey: [...documentQueryKeys.detail(id), 'reload'] as const,
  });
