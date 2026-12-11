import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { DataSourceNotice } from '@/components/layout/data-source-notice';
import { ROUTES } from '@/config/routes';
import { OrdersSkeleton } from '@/features/orders/components/orders-skeleton';
import { OrdersSummaryCards } from '@/features/orders/components/orders-summary-cards';
import { OrdersTable } from '@/features/orders/components/orders-table';
import { ordersRepository } from '@/features/orders/orders.repository';
import { sortByNewest, summarize } from '@/features/orders/orders.service';

/**
 * PÁGINA SSR (renderizada en el servidor en cada request).
 *
 * Son datos privados y cambiantes: no se pueden cachear ni prerenderizar. De hecho
 * esta ruta YA sería dinámica sin el export de abajo, porque lee la cookie de sesión;
 * `force-dynamic` lo deja explícito y evita que un cambio futuro la vuelva estática
 * por accidente.
 *
 * La sesión la exige el layout privado (`(private)/layout.tsx`) + proxy.ts. La página
 * no recibe ni pasa el id del usuario: la identidad viaja en la cookie, igual que en
 * una llamada con `withCredentials` (ver orders.http.ts).
 *
 * Streaming: el encabezado se envía al navegador de inmediato y la tabla llega
 * cuando la API responde, gracias al <Suspense>. Sin eso, el usuario miraría una
 * pantalla en blanco durante toda la llamada.
 */
export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Mis pedidos' };

export default function OrdersPage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <Link href={ROUTES.dashboard} className="text-ink-soft hover:text-brand text-sm">
          ← Volver al panel
        </Link>
        <div className="flex items-center gap-3">
          <h1 className="text-ink text-3xl font-bold">Mis pedidos</h1>
          <DataSourceNotice feature="orders" />
        </div>
        <p className="text-ink-soft">Renderizado en el servidor en cada visita, con los datos de tu sesión.</p>
      </header>

      <Suspense fallback={<OrdersSkeleton />}>
        <OrdersPanel />
      </Suspense>
    </div>
  );
}

/**
 * Componente de servidor que pide los datos. Está separado para que el `await`
 * ocurra DENTRO del Suspense: así solo esta parte espera.
 */
async function OrdersPanel() {
  const orders = sortByNewest(await ordersRepository.listMine());
  const summary = summarize(orders);

  return (
    <div className="flex flex-col gap-6">
      <OrdersSummaryCards summary={summary} />
      <OrdersTable orders={orders} />
    </div>
  );
}
