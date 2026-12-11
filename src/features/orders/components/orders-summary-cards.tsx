import { Card } from '@/components/ui/card';
import { formatDate, formatMoney, formatNumber } from '@/lib/format';
import type { OrdersSummary } from '../types';

const Metric = ({ label, value, hint }: { label: string; value: string; hint?: string }) => (
  <Card className="p-5">
    <p className="text-ink-soft text-xs uppercase">{label}</p>
    <p className="text-ink mt-2 text-2xl font-semibold">{value}</p>
    {hint && <p className="text-ink-soft mt-1 text-xs">{hint}</p>}
  </Card>
);

/** Presentación pura: recibe el resumen ya calculado por el servicio. */
export function OrdersSummaryCards({ summary }: { summary: OrdersSummary }) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Metric label="Pedidos" value={formatNumber(summary.count)} hint={`${formatNumber(summary.openCount)} en curso`} />
      <Metric label="Total gastado" value={formatMoney(summary.totalSpent, summary.currency)} hint="Sin contar anulados" />
      <Metric label="Último pedido" value={summary.lastOrderAt ? formatDate(summary.lastOrderAt) : '—'} />
    </div>
  );
}
