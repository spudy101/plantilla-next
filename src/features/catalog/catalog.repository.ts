import { selectAdapter } from '@/lib/data-source';
import { catalogHttpRepository } from './catalog.http';
import { catalogMockRepository } from './catalog.mock';
import type { Product } from './types';

/**
 * CONTRATO de acceso a datos del catálogo (puerto). Habla en dominio: recibe y
 * devuelve `Product`, no DTOs ni respuestas HTTP.
 *
 * Páginas y servicios dependen de esta interfaz, nunca de una implementación
 * concreta (inversión de dependencias): por eso se puede cambiar `mock` por `http`
 * con una variable de entorno y no se rompe nada.
 */
export type CatalogRepository = {
  listProducts(options?: { limit?: number }): Promise<Product[]>;
  getProduct(id: string): Promise<Product | null>;
  /** Ids para prerenderizar las fichas con `generateStaticParams`. */
  listProductIds(): Promise<string[]>;
};

const pick = () => selectAdapter<CatalogRepository>('catalog', { http: catalogHttpRepository, mock: catalogMockRepository });

/**
 * Fachada estable: resuelve la implementación en cada llamada (no al importar el
 * módulo), así leer el entorno nunca ocurre durante el bundling.
 */
export const catalogRepository: CatalogRepository = {
  listProducts: options => pick().listProducts(options),
  getProduct: id => pick().getProduct(id),
  listProductIds: () => pick().listProductIds()
};
