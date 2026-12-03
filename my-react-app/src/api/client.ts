// Mạnh-code
import axios from 'axios';
import baseApi, { getErrorMessage } from '../services/api';

export const TOKEN_KEY = 'token';

type Query = Record<string, string | number | undefined | null>;

const clean = (query?: Query) =>
  query
    ? Object.fromEntries(Object.entries(query).filter(([, v]) => v !== undefined && v !== null && v !== ''))
    : undefined;

export const api = {
  get: async <T>(path: string, query?: Query) => (await baseApi.get<T>(path, { params: clean(query) })).data,
  post: async <T>(path: string, body?: unknown) => (await baseApi.post<T>(path, body ?? {})).data,
  put: async <T>(path: string, body?: unknown) => (await baseApi.put<T>(path, body ?? {})).data,
  patch: async <T>(path: string, body?: unknown) => (await baseApi.patch<T>(path, body ?? {})).data,
  del: async <T = void>(path: string) => (await baseApi.delete<T>(path)).data,
};

export const errMsg = (e: unknown) =>
  axios.isAxiosError(e) ? getErrorMessage(e) : e instanceof Error ? e.message : 'Có lỗi xảy ra';
