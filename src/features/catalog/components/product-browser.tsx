'use client';

import { useMemo, useState } from 'react';
import { Input } from '@/components/ui/input';
import { searchProducts, sortProducts } from '../catalog.service';
import type { Product, ProductSort } from '../types';
import { ProductCard } from './product-card';

/**
 * ÚNICO componente de cliente del catálogo, y solo porque filtra y ordena en el
 * navegador: eso necesita estado y eventos.
 *
 * ¿Por qué no leer `searchParams` en la página, que sería más "server-first"?
 * Porque leer searchParams vuelve DINÁMICA la ruta y mataría el ISR. Al filtrar en
 * memoria sobre una lista ya prerenderizada, la página sigue siendo estática y el
 * filtrado es instantáneo, sin ir al servidor.
 *
 * Fíjate que el filtro y el orden NO están acá: se delegan al servicio
 * (`catalog.service`), que es el mismo que usa el servidor. El componente solo
 * maneja la interacción.
 */

const sortOptions: { value: ProductSort; label: string }[] = [
  { value: 'relevance', label: 'Relevancia' },
  { value: 'price-asc', label: 'Precio: menor a mayor' },
  { value: 'price-desc', label: 'Precio: mayor a menor' },
  { value: 'rating', label: 'Mejor evaluados' }
];

export function ProductBrowser({ products }: { products: Product[] }) {
  const [term, setTerm] = useState('');
  const [sort, setSort] = useState<ProductSort>('relevance');

  const visible = useMemo(() => sortProducts(searchProducts(products, term), sort), [products, term, sort]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Input
          type="search"
          value={term}
          onChange={event => setTerm(event.target.value)}
          placeholder="Buscar por nombre, marca o categoría"
          aria-label="Buscar productos"
          className="sm:max-w-xs"
        />
        <label className="text-ink-soft flex items-center gap-2 text-sm sm:ml-auto">
          Ordenar por
          <select
            value={sort}
            onChange={event => setSort(event.target.value as ProductSort)}
            className="border-line bg-surface text-ink focus-visible:ring-brand/40 h-10 rounded-lg border px-3 text-sm focus-visible:ring-2 focus-visible:outline-none"
          >
            {sortOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p aria-live="polite" className="text-ink-soft text-sm">
        {visible.length} {visible.length === 1 ? 'producto' : 'productos'}
      </p>

      {visible.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <p className="text-ink-soft border-line rounded-2xl border border-dashed p-10 text-center text-sm">
          No encontramos productos para “{term}”.
        </p>
      )}
    </div>
  );
}
