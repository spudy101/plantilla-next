import 'server-only';
import { isApiError } from '@/lib/api/api-error';
import { fetchJson } from '@/lib/api/request';
import { getEnv } from '@/lib/env';
import { parseProduct, parseProductList } from './catalog.dto';
import type { CatalogRepository } from './catalog.repository';

/**
 * Implementación HTTP del catálogo contra una API pública (sin sesión).
 *
 * La política de caché se declara ACÁ, no en la página: el catálogo cambia poco,
 * así que se cachea y se revalida cada 5 minutos. Eso es lo que habilita el ISR
 * (un `no-store` acá volvería dinámica la página aunque exportara `revalidate`).
 */

const REVALIDATE_SECONDS = 300;
const CACHE_TAG = 'catalog'; // revalidateTag('catalog') para invalidar a demanda

const catalogCache = { revalidate: REVALIDATE_SECONDS, tags: [CACHE_TAG] } as const;

const DEFAULT_LIMIT = 12;
const IDS_LIMIT = 24;

export const catalogHttpRepository: CatalogRepository = {
  listProducts: ({ limit = DEFAULT_LIMIT } = {}) =>
    fetchJson(getEnv().CATALOG_API_URL, 'products', { query: { limit }, cache: catalogCache, parse: parseProductList }),

  async getProduct(id) {
    try {
      return await fetchJson(getEnv().CATALOG_API_URL, `products/${encodeURIComponent(id)}`, {
        cache: catalogCache,
        parse: parseProduct
      });
    } catch (error) {
      // Producto inexistente no es una falla: la página responde 404.
      if (isApiError(error) && error.isNotFound) {
        return null;
      }
      throw error;
    }
  },

  async listProductIds() {
    const products = await fetchJson(getEnv().CATALOG_API_URL, 'products', {
      query: { limit: IDS_LIMIT },
      cache: catalogCache,
      parse: parseProductList
    });
    return products.map(product => product.id);
  }
};
