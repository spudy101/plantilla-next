import type { Availability, Product, ProductSort } from './types';

/**
 * LÓGICA DE NEGOCIO del catálogo: funciones puras sobre el dominio.
 *
 * No importa `fetch`, ni el repositorio, ni React: recibe `Product[]` y devuelve
 * datos. Por eso se testea sin levantar nada (ver catalog.service.test.ts) y da
 * exactamente el mismo resultado con datos mock o con la API real.
 */

/** Bajo este stock se avisa "últimas unidades". */
export const LOW_STOCK_THRESHOLD = 5;

/** Descuentos menores a esto se consideran ruido y no se muestran como oferta. */
const MIN_RELEVANT_DISCOUNT = 1;

const round2 = (value: number) => Math.round(value * 100) / 100;

/** Precio que realmente paga el cliente. Regla de negocio, no de presentación. */
export const finalPrice = (product: Product): number => round2(product.listPrice * (1 - product.discountPercent / 100));

export const savings = (product: Product): number => round2(product.listPrice - finalPrice(product));

export const isOnSale = (product: Product): boolean => product.discountPercent >= MIN_RELEVANT_DISCOUNT;

export const availabilityOf = (product: Product): Availability =>
  product.stock <= 0 ? 'out-of-stock' : product.stock <= LOW_STOCK_THRESHOLD ? 'low-stock' : 'in-stock';

export const isPurchasable = (product: Product): boolean => availabilityOf(product) !== 'out-of-stock';

/** Destacados: mejor evaluados entre los que se pueden comprar. */
export const featuredProducts = (products: readonly Product[], max = 3): Product[] =>
  products
    .filter(isPurchasable)
    .toSorted((a, b) => b.rating - a.rating)
    .slice(0, max);

/** `relevance` = disponibles primero, luego mejor evaluados. */
export const sortProducts = (products: readonly Product[], sort: ProductSort): Product[] => {
  const comparators: Record<ProductSort, (a: Product, b: Product) => number> = {
    relevance: (a, b) => Number(isPurchasable(b)) - Number(isPurchasable(a)) || b.rating - a.rating,
    'price-asc': (a, b) => finalPrice(a) - finalPrice(b),
    'price-desc': (a, b) => finalPrice(b) - finalPrice(a),
    rating: (a, b) => b.rating - a.rating
  };
  return products.toSorted(comparators[sort]);
};

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, ''); // búsqueda insensible a tildes

/** Busca por nombre, marca o categoría. Término vacío = sin filtro. */
export const searchProducts = (products: readonly Product[], term: string): Product[] => {
  const query = normalize(term.trim());
  if (!query) {
    return [...products];
  }
  return products.filter(product => normalize(`${product.name} ${product.brand ?? ''} ${product.category}`).includes(query));
};

export const categoriesOf = (products: readonly Product[]): string[] =>
  [...new Set(products.map(product => product.category))].toSorted();
