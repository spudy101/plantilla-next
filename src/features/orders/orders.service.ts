import type { Order, OrdersSummary, OrderStatus } from './types';

/**
 * LÓGICA DE NEGOCIO de pedidos: funciones puras, sin fetch ni React.
 *
 * Los totales se calculan acá (no los pide a la API) porque son una regla del
 * dominio: con mocks o con backend real el resultado tiene que ser idéntico.
 */

/** Estados en los que el pedido todavía está en curso. */
const OPEN_STATUSES: readonly OrderStatus[] = ['PENDING', 'PAID', 'SHIPPED'];

const DEFAULT_CURRENCY = 'CLP';

export const isOpen = (order: Order): boolean => OPEN_STATUSES.includes(order.status);

export const itemsCount = (order: Order): number => order.items.reduce((total, item) => total + item.quantity, 0);

export const subtotal = (order: Order): number => order.items.reduce((total, item) => total + item.unitPrice * item.quantity, 0);

export const orderTotal = (order: Order): number => subtotal(order) + order.shippingCost;

/** Regla de negocio: solo se anula un pedido que aún no se paga. */
export const canBeCancelled = (order: Order): boolean => order.status === 'PENDING';

export const sortByNewest = (orders: readonly Order[]): Order[] =>
  orders.toSorted((a, b) => new Date(b.placedAt).getTime() - new Date(a.placedAt).getTime());

/** KPIs del panel. Los cancelados no suman al gasto. */
export const summarize = (orders: readonly Order[]): OrdersSummary => {
  const billable = orders.filter(order => order.status !== 'CANCELLED');
  const newest = sortByNewest(orders)[0];

  return {
    count: orders.length,
    openCount: orders.filter(isOpen).length,
    totalSpent: billable.reduce((total, order) => total + orderTotal(order), 0),
    currency: orders[0]?.currency ?? DEFAULT_CURRENCY,
    lastOrderAt: newest?.placedAt ?? null
  };
};
