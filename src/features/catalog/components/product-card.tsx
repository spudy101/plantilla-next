import Image from 'next/image';
import Link from 'next/link';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import { ROUTES } from '@/config/routes';
import { formatMoney, formatNumber } from '@/lib/format';
import { availabilityOf, finalPrice, isOnSale } from '../catalog.service';
import type { Availability, Product } from '../types';

/**
 * Componente de PRESENTACIÓN: recibe un `Product` y lo dibuja. No pide datos, no
 * tiene estado y no decide reglas (el precio final y la disponibilidad los calcula
 * el servicio). Así sirve igual en un árbol de servidor o de cliente.
 */

const availabilityLabels: Record<Availability, { text: string; tone: BadgeTone }> = {
  'in-stock': { text: 'Disponible', tone: 'success' },
  'low-stock': { text: 'Últimas unidades', tone: 'warning' },
  'out-of-stock': { text: 'Agotado', tone: 'neutral' }
};

export function ProductCard({ product }: { product: Product }) {
  const availability = availabilityLabels[availabilityOf(product)];
  const price = finalPrice(product);
  const onSale = isOnSale(product);

  return (
    <article className="border-line bg-surface flex flex-col overflow-hidden rounded-2xl border shadow-sm transition-shadow hover:shadow-md">
      <div className="bg-muted relative aspect-4/3">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, 320px"
            className="object-cover"
          />
        ) : (
          // Sin imagen: marcador decorativo (aria-hidden) en vez de un hueco roto.
          <div aria-hidden className="text-ink-soft/40 flex h-full items-center justify-center text-4xl font-bold">
            {product.name.slice(0, 2).toUpperCase()}
          </div>
        )}
        {onSale && (
          <Badge tone="danger" className="absolute top-3 left-3">
            -{formatNumber(product.discountPercent)}%
          </Badge>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-ink-soft text-xs uppercase">{product.brand ?? product.category}</p>
        <h3 className="text-ink leading-snug font-semibold">
          <Link href={ROUTES.productDetail(product.id)} className="hover:text-brand focus-visible:text-brand">
            {product.name}
          </Link>
        </h3>

        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div>
            <p className="text-ink text-lg font-semibold">{formatMoney(price, product.currency)}</p>
            {onSale && <p className="text-ink-soft text-xs line-through">{formatMoney(product.listPrice, product.currency)}</p>}
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="text-ink-soft text-xs">★ {formatNumber(product.rating, 1)}</span>
            <Badge tone={availability.tone}>{availability.text}</Badge>
          </div>
        </div>
      </div>
    </article>
  );
}
