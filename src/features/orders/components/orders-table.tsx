import { Card } from '@/components/ui/card';
import { formatDate, formatMoney, formatNumber } from '@/lib/format';
import { itemsCount, orderTotal } from '../orders.service';
import type { Order } from '../types';
import { OrderStatusBadge } from './order-status-badge';

/**
 * Tabla de pedidos. Server component: es solo lectura, no necesita interactividad
 * y así su JavaScript no se manda al navegador.
 */
export function OrdersTable({ orders }: { orders: Order[] }) {
  if (orders.length === 0) {
    return (
      <Card>
        <p className="text-ink-soft text-sm">Todavía no tienes pedidos. Cuando compres algo, aparecerá acá.</p>
      </Card>
    );
  }

  return (
    <Card className="overflow-x-auto p-0">
      <table className="w-full min-w-[36rem] text-sm">
        <caption className="sr-only">Historial de pedidos del usuario</caption>
        <thead className="text-ink-soft border-line border-b text-left text-xs uppercase">
          <tr>
            <th scope="col" className="px-5 py-3 font-medium">
              Pedido
            </th>
            <th scope="col" className="px-5 py-3 font-medium">
              Fecha
            </th>
            <th scope="col" className="px-5 py-3 font-medium">
              Estado
            </th>
            <th scope="col" className="px-5 py-3 text-right font-medium">
              Total
            </th>
          </tr>
        </thead>
        <tbody className="divide-line divide-y">
          {orders.map(order => (
            <tr key={order.id}>
              <th scope="row" className="text-ink px-5 py-4 text-left font-medium">
                {order.reference}
                <span className="text-ink-soft block text-xs font-normal">
                  {formatNumber(itemsCount(order))} {itemsCount(order) === 1 ? 'artículo' : 'artículos'}
                </span>
              </th>
              <td className="text-ink-soft px-5 py-4">{formatDate(order.placedAt)}</td>
              <td className="px-5 py-4">
                <OrderStatusBadge status={order.status} />
              </td>
              <td className="text-ink px-5 py-4 text-right font-medium">{formatMoney(orderTotal(order), order.currency)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
