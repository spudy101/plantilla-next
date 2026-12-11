import { requireApiUrl } from '@/lib/env';
import { ApiError, type FieldError } from './api-error';
import { requestJson, type CachePolicy, type HttpMethod, type QueryParams } from './request';

// Cliente del SERVIDOR hacia la API privada (api-gateway), que responde siempre con
// el envelope `ApiResponse`. Desenvuelve `data` y traduce los errores a ApiError.
//
// Solo se usa en server components, server actions y proxy.ts: el navegador nunca
// llama al backend directo (patrón BFF). getEnv() falla si se importa desde el cliente.

/** Forma estándar de respuesta del backend (ApiResponse). */
type ApiEnvelope<T> = {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  metadata?: unknown;
  errorCode?: string;
  errors?: unknown;
};

type RequestOptions = {
  method?: HttpMethod;
  body?: unknown;
  query?: QueryParams;
  /** Access token para endpoints protegidos */
  token?: string;
  /** Reenvía las cookies del navegador a la API (sesión por cookie, estilo withCredentials) */
  forwardCookies?: boolean;
  /** Por defecto `no-store`: los datos de la API privada son por request */
  cache?: CachePolicy;
};

const toFieldErrors = (errors: unknown): FieldError[] =>
  Array.isArray(errors)
    ? errors
        .filter((e): e is FieldError => typeof e?.field === 'string' && typeof e?.message === 'string')
        .map(({ field, message, hint }) => ({ field, message, hint: hint ?? null }))
    : [];

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { ok, status, payload: raw } = await requestJson(requireApiUrl(), path, options);
  const payload = raw as ApiEnvelope<T> | null;

  if (!ok || !payload?.success) {
    throw new ApiError(
      status,
      payload?.message ?? 'Ocurrió un error inesperado',
      payload?.errorCode ?? null,
      toFieldErrors(payload?.errors)
    );
  }

  return payload.data;
}
