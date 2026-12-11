/** MODELO DE DOMINIO de pedidos (ver el porqué en features/catalog/types.ts). */

export type OrderStatus = 'PENDING' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export type OrderItem = {
  productId: string;
  name: string;
  quantity: number;
  /** Precio unitario cobrado, en la moneda del pedido. */
  unitPrice: number;
};

export type Order = {
  id: string;
  /** Código visible para el cliente (el que aparece en el correo). */
  reference: string;
  status: OrderStatus;
  /** ISO 8601. */
  placedAt: string;
  currency: string;
  shippingCost: number;
  items: OrderItem[];
};

export type OrdersSummary = {
  count: number;
  /** Pedidos todavía en curso. */
  openCount: number;
  /** Total gastado, sin contar pedidos cancelados. */
  totalSpent: number;
  currency: string;
  lastOrderAt: string | null;
};
