import { describe, expect, it } from 'vitest';
import { canBeCancelled, isOpen, itemsCount, orderTotal, sortByNewest, subtotal, summarize } from './orders.service';
import type { Order, OrderStatus } from './types';

const order = (overrides: Partial<Order> = {}): Order => ({
  id: 'ord_1',
  reference: 'PM-1',
  status: 'PAID',
  placedAt: '2026-11-01T00:00:00.000Z',
  currency: 'CLP',
  shippingCost: 4990,
  items: [{ productId: '1', name: 'Teclado', quantity: 2, unitPrice: 50000 }],
  ...overrides
});

describe('totales', () => {
  it('suma cantidad por precio unitario y agrega el envío', () => {
    const subject = order({
      items: [
        { productId: '1', name: 'Teclado', quantity: 2, unitPrice: 50000 },
        { productId: '2', name: 'Mouse', quantity: 1, unitPrice: 30000 }
      ]
    });
    expect(subtotal(subject)).toBe(130000);
    expect(orderTotal(subject)).toBe(134990);
    expect(itemsCount(subject)).toBe(3);
  });
});

describe('estados', () => {
  it.each<[OrderStatus, boolean]>([
    ['PENDING', true],
    ['PAID', true],
    ['SHIPPED', true],
    ['DELIVERED', false],
    ['CANCELLED', false]
  ])('%s en curso: %s', (status, expected) => {
    expect(isOpen(order({ status }))).toBe(expected);
  });

  it('solo se anula un pedido pendiente de pago', () => {
    expect(canBeCancelled(order({ status: 'PENDING' }))).toBe(true);
    expect(canBeCancelled(order({ status: 'PAID' }))).toBe(false);
  });
});

describe('resumen', () => {
  const orders = [
    order({ id: 'a', status: 'DELIVERED', placedAt: '2026-10-01T00:00:00.000Z', shippingCost: 0 }),
    order({ id: 'b', status: 'PENDING', placedAt: '2026-12-09T00:00:00.000Z', shippingCost: 0 }),
    order({ id: 'c', status: 'CANCELLED', placedAt: '2026-11-15T00:00:00.000Z', shippingCost: 0 })
  ];

  it('ordena del más nuevo al más antiguo sin mutar', () => {
    expect(sortByNewest(orders).map(o => o.id)).toEqual(['b', 'c', 'a']);
    expect(orders.map(o => o.id)).toEqual(['a', 'b', 'c']);
  });

  it('excluye cancelados del gasto y cuenta los pedidos en curso', () => {
    expect(summarize(orders)).toEqual({
      count: 3,
      openCount: 1,
      totalSpent: 200000,
      currency: 'CLP',
      lastOrderAt: '2026-12-09T00:00:00.000Z'
    });
  });

  it('sin pedidos devuelve un resumen vacío coherente', () => {
    expect(summarize([])).toEqual({ count: 0, openCount: 0, totalSpent: 0, currency: 'CLP', lastOrderAt: null });
  });
});
