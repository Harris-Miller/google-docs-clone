import axios, { AxiosError } from 'axios';

export const api = axios.create({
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
