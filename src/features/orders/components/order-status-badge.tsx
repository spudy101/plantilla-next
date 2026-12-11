import { Badge, type BadgeTone } from '@/components/ui/badge';
import type { OrderStatus } from '../types';

/** Traducción estado → etiqueta visible. Único lugar donde se decide cómo se ve cada estado. */
const labels: Record<OrderStatus, { text: string; tone: BadgeTone }> = {
  PENDING: { text: 'Pendiente de pago', tone: 'warning' },
  PAID: { text: 'Pagado', tone: 'brand' },
  SHIPPED: { text: 'En camino', tone: 'brand' },
  DELIVERED: { text: 'Entregado', tone: 'success' },
  CANCELLED: { text: 'Anulado', tone: 'neutral' }
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { text, tone } = labels[status];
  return <Badge tone={tone}>{text}</Badge>;
}
