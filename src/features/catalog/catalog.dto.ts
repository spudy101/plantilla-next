import { z } from 'zod';
import type { Product } from './types';

/**
 * FRONTERA con la API del catálogo (https://dummyjson.com/products).
 *
 * Acá vive todo lo que depende de la forma de la respuesta: el schema que la valida
 * y el mapper que la convierte al dominio. Es el único archivo que hay que tocar si
 * la API cambia de contrato o se reemplaza por otra.
 *
 * El JSON mock pasa por este MISMO parser: si el mock se desactualiza respecto del
 * contrato, falla en desarrollo en vez de mentirnos.
 */

const CATALOG_CURRENCY = 'USD'; // la API no informa moneda: el contrato la fija acá

const productDto = z.object({
  id: z.union([z.number(), z.string()]),
  title: z.string(),
  description: z.string().nullish(),
  category: z.string().nullish(),
  brand: z.string().nullish(),
  price: z.number(),
  discountPercentage: z.number().nullish(),
  rating: z.number().nullish(),
  stock: z.number().nullish(),
  thumbnail: z.string().nullish()
});

const productListDto = z.object({ products: z.array(productDto) });

type ProductDto = z.infer<typeof productDto>;

/** Solo URLs absolutas o rutas locales; cualquier otra cosa se descarta. */
const toImageUrl = (thumbnail: string | null | undefined): string | null =>
  thumbnail && (thumbnail.startsWith('http') || thumbnail.startsWith('/')) ? thumbnail : null;

const toProduct = (dto: ProductDto): Product => ({
  id: String(dto.id),
  name: dto.title,
  description: dto.description ?? '',
  category: dto.category ?? 'otros',
  brand: dto.brand ?? null,
  listPrice: dto.price,
  discountPercent: dto.discountPercentage ?? 0,
  currency: CATALOG_CURRENCY,
  rating: dto.rating ?? 0,
  stock: dto.stock ?? 0,
  imageUrl: toImageUrl(dto.thumbnail)
});

export const parseProductList = (payload: unknown): Product[] => productListDto.parse(payload).products.map(toProduct);

export const parseProduct = (payload: unknown): Product => toProduct(productDto.parse(payload));
