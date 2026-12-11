/**
 * MODELO DE DOMINIO del catálogo. Es lo único que ven los servicios y los componentes.
 *
 * No es la respuesta de la API: la API habla en su idioma (`title`, `discountPercentage`,
 * `thumbnail`…) y el mapper de `catalog.dto.ts` traduce a estos nombres. Si mañana
 * cambiamos de proveedor, cambia el mapper y nada más.
 */

export type Product = {
  id: string;
  name: string;
  description: string;
  category: string;
  brand: string | null;
  /** Precio de lista, sin descuento, en `currency`. */
  listPrice: number;
  /** 0 a 100. */
  discountPercent: number;
  currency: string;
  /** 0 a 5. */
  rating: number;
  stock: number;
  imageUrl: string | null;
};

export type Availability = 'in-stock' | 'low-stock' | 'out-of-stock';

export type ProductSort = 'relevance' | 'price-asc' | 'price-desc' | 'rating';
