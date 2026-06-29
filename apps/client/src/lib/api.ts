import type { Document } from "@google-docs/shared";

const apiBase = import.meta.env.PUBLIC_API_URL
  ? `${import.meta.env.PUBLIC_API_URL}/api`
  : "/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBase}${path}`, {
    headers: { "Content-Type": "application/json", ...init?.headers },
    ...init,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: response.statusText }));
    throw new Error(error.error ?? "Request failed");
  }

  return response.json() as Promise<T>;
}

export function fetchDocuments(): Promise<Document[]> {
  return request<Document[]>("/documents");
}

export function fetchDocument(id: string): Promise<Document> {
  return request<Document>(`/documents/${id}`);
}

export function createDocument(title?: string): Promise<Document> {
  return request<Document>("/documents", {
    method: "POST",
    body: JSON.stringify({ title }),
  });
}

export function updateDocument(id: string, title: string): Promise<Document> {
  return request<Document>(`/documents/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ title }),
  });
}
