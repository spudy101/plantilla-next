import type { Metadata } from 'next';
import { DataSourceNotice } from '@/components/layout/data-source-notice';
import { catalogRepository } from '@/features/catalog/catalog.repository';
import { featuredProducts } from '@/features/catalog/catalog.service';
import { ProductBrowser } from '@/features/catalog/components/product-browser';
import { ProductCard } from '@/features/catalog/components/product-card';

/**
 * PÁGINA ISR (Incremental Static Regeneration).
 *
 * Se prerenderiza en el build y se sirve como HTML estático. Pasados 5 minutos, la
 * primera visita recibe igual la versión cacheada (rápida) y Next regenera la página
 * en segundo plano para las siguientes. Datos casi frescos con costo de archivo estático.
 *
 * Requisitos que se cumplen acá:
 *  1. No se usan APIs dinámicas (cookies, headers, searchParams) en toda la rama.
 *  2. El adaptador HTTP cachea con `revalidate` (ver catalog.http.ts); un `no-store`
 *     volvería dinámica la página aunque exista este export.
 *
 * `revalidate` de la página debe ir acompañado del de los datos: manda el menor.
 */
export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Catálogo',
  description: 'Productos disponibles'
};

export default async function CatalogPage() {
  // La página no sabe si esto viene de la API pública o de un JSON del repo.
  const products = await catalogRepository.listProducts();
  const featured = featuredProducts(products);

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <h1 className="text-ink text-3xl font-bold">Catálogo</h1>
          <DataSourceNotice feature="catalog" />
        </div>
        <p className="text-ink-soft">
          Página estática regenerada cada {revalidate / 60} minutos (ISR). El buscador filtra en el navegador, sin volver al
          servidor.
        </p>
      </header>

      {featured.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-ink text-xl font-semibold">Destacados</h2>
          {/* Renderizado en el SERVIDOR: cero JavaScript enviado por esta sección. */}
          <div className="grid gap-4 sm:grid-cols-3">
            {featured.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      <section className="flex flex-col gap-4">
        <h2 className="text-ink text-xl font-semibold">Todos los productos</h2>
        {/* Componente de cliente: necesita estado para buscar y ordenar. */}
        <ProductBrowser products={products} />
      </section>
    </div>
  );
}
