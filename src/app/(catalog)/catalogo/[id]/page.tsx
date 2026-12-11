import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ROUTES } from '@/config/routes';
import { catalogRepository } from '@/features/catalog/catalog.repository';
import { availabilityOf, finalPrice, isOnSale, isPurchasable, savings } from '@/features/catalog/catalog.service';
import { formatMoney, formatNumber } from '@/lib/format';

/**
 * FICHA DE PRODUCTO, también ISR.
 *
 * `generateStaticParams` le dice a Next qué fichas prerenderizar en el build; las
 * que no estén en esa lista se generan on-demand en la primera visita y quedan
 * cacheadas (y si el id no existe, 404). Igual que la lista: nada de cookies acá.
 */
export const revalidate = 300;

export async function generateStaticParams() {
  const ids = await catalogRepository.listProductIds();
  return ids.map(id => ({ id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const product = await catalogRepository.getProduct(id);
  return product ? { title: product.name, description: product.description } : { title: 'Producto no encontrado' };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await catalogRepository.getProduct(id);

  if (!product) {
    notFound();
  }

  const price = finalPrice(product);
  const available = isPurchasable(product);

  return (
    <div className="flex flex-col gap-6">
      <Link href={ROUTES.catalog} className="text-ink-soft hover:text-brand text-sm">
        ← Volver al catálogo
      </Link>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="bg-muted relative aspect-square overflow-hidden rounded-2xl">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, 480px"
              className="object-cover"
              priority
            />
          ) : (
            <div aria-hidden className="text-ink-soft/40 flex h-full items-center justify-center text-6xl font-bold">
              {product.name.slice(0, 2).toUpperCase()}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <p className="text-ink-soft text-xs uppercase">{product.brand ?? product.category}</p>
            <h1 className="text-ink mt-1 text-3xl font-bold">{product.name}</h1>
            <p className="text-ink-soft mt-2 text-sm">
              ★ {formatNumber(product.rating, 1)} · {product.category}
            </p>
          </div>

          <div className="flex items-end gap-3">
            <p className="text-ink text-3xl font-semibold">{formatMoney(price, product.currency)}</p>
            {isOnSale(product) && (
              <>
                <p className="text-ink-soft text-sm line-through">{formatMoney(product.listPrice, product.currency)}</p>
                <Badge tone="danger">Ahorras {formatMoney(savings(product), product.currency)}</Badge>
              </>
            )}
          </div>

          <p className="text-ink-soft">{product.description}</p>

          <Card className="flex items-center justify-between gap-4 p-4">
            <div className="text-sm">
              <p className="text-ink font-medium">{available ? 'Disponible' : 'Sin stock'}</p>
              <p className="text-ink-soft">
                {availabilityOf(product) === 'low-stock'
                  ? `Quedan ${formatNumber(product.stock)} unidades`
                  : available
                    ? `${formatNumber(product.stock)} unidades en bodega`
                    : 'Avísame cuando llegue'}
              </p>
            </div>
            <Button disabled={!available}>{available ? 'Agregar al carro' : 'Agotado'}</Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
