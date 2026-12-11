import { ApiError } from './api-error';
import { parseResponse } from './parse';

/**
 * TRANSPORTE HTTP. Capa más baja del acceso a datos: no sabe de dominio, ni de
 * negocio, ni de la forma de las respuestas. Solo resuelve lo técnico:
 * URL + query, timeout, headers, cookies, política de caché y errores de red.
 *
 * Encima de esto van los ADAPTADORES de cada feature (`*.http.ts`), que sí conocen
 * los endpoints y traducen la respuesta al dominio.
 */

const DEFAULT_TIMEOUT_MS = 10_000;

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/**
 * Política de caché de Next para esta llamada. La decide el ADAPTADOR, no la página:
 *
 *  - `'no-store'`: datos por request (vuelve dinámica la ruta → SSR).
 *  - `{ revalidate }`: cacheado y revalidado cada N segundos (habilita ISR).
 *
 * Un `fetch` con `no-store` dentro de una página que quiere ser ISR la vuelve
 * dinámica: por eso cada endpoint declara explícitamente cómo se cachea.
 */
export type CachePolicy = 'no-store' | { revalidate: number; tags?: readonly string[] };

export type QueryParams = Record<string, string | number | boolean | undefined | null>;

export type JsonRequestInit = {
  method?: HttpMethod;
  body?: unknown;
  query?: QueryParams;
  /** Bearer token para endpoints protegidos. */
  token?: string;
  /**
   * Equivalente de `withCredentials` en el servidor.
   *
   * En el navegador la cookie de sesión viaja sola; en SSR NO: el fetch lo hace el
   * servidor de Next, que no es el navegador y no tiene cookies propias. Hay que
   * reenviar explícitamente las del request entrante.
   */
  forwardCookies?: boolean;
  cache?: CachePolicy;
  timeoutMs?: number;
  headers?: Record<string, string>;
};

export type JsonResponse = {
  ok: boolean;
  status: number;
  /** Cuerpo parseado como JSON, o `null` si no venía JSON. */
  payload: unknown;
  /** `Set-Cookie` de la API (útil si el backend maneja la sesión con cookie propia). */
  setCookie: string[];
};

const buildUrl = (baseUrl: string, path: string, query?: QueryParams): string => {
  // Concatena en vez de resolver con URL relativa: así un baseUrl con prefijo
  // ("https://host/api") no pierde ese prefijo al pasar un path absoluto.
  const base = baseUrl.replace(/\/+$/, '');
  const url = new URL(path.startsWith('/') ? `${base}${path}` : `${base}/${path}`);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
};

/** Next extiende RequestInit con `next`; se tipa explícito para no depender de la ampliación global. */
type NextRequestInit = RequestInit & { next?: { revalidate?: number | false; tags?: string[] } };

const toNextCache = (cache: CachePolicy = 'no-store'): NextRequestInit =>
  cache === 'no-store'
    ? { cache: 'no-store' }
    : // En Next 16 la caché es opt-in: 'force-cache' entra al Data Cache y
      // next.revalidate define cada cuánto se considera obsoleta.
      { cache: 'force-cache', next: { revalidate: cache.revalidate, tags: cache.tags ? [...cache.tags] : undefined } };

/**
 * Cookies del request entrante como header `Cookie`.
 *
 * `next/headers` se importa dinámicamente porque este módulo también se usa desde
 * proxy.ts, donde ese import no existe.
 */
async function incomingCookieHeader(): Promise<string | undefined> {
  const { cookies } = await import('next/headers');
  const all = (await cookies()).getAll();
  return all.length ? all.map(({ name, value }) => `${name}=${value}`).join('; ') : undefined;
}

/** Hace la llamada y devuelve el resultado crudo, sin interpretar si es éxito o error. */
export async function requestJson(baseUrl: string, path: string, init: JsonRequestInit = {}): Promise<JsonResponse> {
  const { method = 'GET', body, query, token, forwardCookies, cache, timeoutMs = DEFAULT_TIMEOUT_MS, headers } = init;
  const cookie = forwardCookies ? await incomingCookieHeader() : undefined;

  let response: Response;
  try {
    response = await fetch(buildUrl(baseUrl, path, query), {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(cookie && { Cookie: cookie }),
        ...headers
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
      ...toNextCache(cache)
    });
  } catch {
    // Red caída, DNS, timeout… nunca se filtra el error nativo hacia arriba.
    throw new ApiError(503, 'No pudimos conectar con el servidor. Intenta nuevamente.', 'NETWORK_ERROR');
  }

  return {
    ok: response.ok,
    status: response.status,
    payload: await response.json().catch(() => null),
    setCookie: response.headers.getSetCookie?.() ?? []
  };
}

/**
 * Igual que `requestJson`, pero para APIs que devuelven el recurso directo (sin envelope):
 * lanza `ApiError` si el status no es 2xx y valida la forma de la respuesta.
 *
 * El `parse` es el contrato con la API: si cambia el JSON, falla acá y no a mitad
 * de un componente.
 */
export async function fetchJson<T>(
  baseUrl: string,
  path: string,
  { parse, ...init }: JsonRequestInit & { parse: (payload: unknown) => T }
): Promise<T> {
  const { ok, status, payload } = await requestJson(baseUrl, path, init);

  if (!ok) {
    const message =
      typeof payload === 'object' && payload !== null && 'message' in payload
        ? String(payload.message)
        : 'Ocurrió un error inesperado';
    throw new ApiError(status, message);
  }

  return parseResponse(path, payload, parse);
}
