import 'server-only';
import { mockLatency } from '@/lib/mock';
import productsPayload from './mocks/products.json';
import { parseProductList } from './catalog.dto';
import type { CatalogRepository } from './catalog.repository';

/**
 * Implementación mock: el JSON de `mocks/` tiene la forma CRUDA de la API y pasa
 * por el mismo parser/mapper que la implementación HTTP. Así el mock no puede
 * "mentir": si cambia el contrato, el mock falla igual que la API real.
 */

const allProducts = () => parseProductList(productsPayload);

export const catalogMockRepository: CatalogRepository = {
  async listProducts({ limit } = {}) {
    await mockLatency();
    const products = allProducts();
    return limit ? products.slice(0, limit) : products;
  },

  async getProduct(id) {
    await mockLatency();
    return allProducts().find(product => product.id === id) ?? null;
  },

  async listProductIds() {
    return allProducts().map(product => product.id);
  }
};
