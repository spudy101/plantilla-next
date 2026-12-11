import 'server-only';
import { isApiError } from '@/lib/api/api-error';
import { apiFetch } from '@/lib/api/http';
import { parseResponse } from '@/lib/api/parse';
import { parseOrder, parseOrderList } from './orders.dto';
import type { OrdersRepository } from './orders.repository';

/**
 * Implementación HTTP contra la API PRIVADA (requiere sesión).
 *
 * Sobre la cookie: en el navegador, `withCredentials` hace que la cookie de sesión
 * viaje sola. En SSR no hay navegador — el fetch sale del servidor de Next — así que
 * `forwardCookies: true` copia las cookies del request entrante al request hacia la
 * API. Es el equivalente exacto, pero explícito.
 *
 * Si tu API usa `Authorization: Bearer` en vez de cookie propia, cambia
 * `forwardCookies` por `token: await getAccessToken()`; la página no se entera.
 *
 * Caché: `no-store`. Son datos privados y por request → la ruta queda dinámica (SSR).
 * Cachear esto sería un bug de seguridad: un usuario vería los pedidos de otro.
 */

const ORDERS_PATH = '/api/v1/orders/me';

export const ordersHttpRepository: OrdersRepository = {
  async listMine() {
    const payload = await apiFetch<unknown>(ORDERS_PATH, { forwardCookies: true, cache: 'no-store' });
    return parseResponse(ORDERS_PATH, payload, parseOrderList);
  },

  async getMine(id) {
    const path = `${ORDERS_PATH}/${encodeURIComponent(id)}`;
    try {
      const payload = await apiFetch<unknown>(path, { forwardCookies: true, cache: 'no-store' });
      return parseResponse(path, payload, parseOrder);
    } catch (error) {
      if (isApiError(error) && error.isNotFound) {
        return null;
      }
      throw error;
    }
  }
};
