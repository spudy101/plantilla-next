import { selectAdapter } from '@/lib/data-source';
import { ordersHttpRepository } from './orders.http';
import { ordersMockRepository } from './orders.mock';
import type { Order } from './types';

/**
 * CONTRATO de acceso a datos de pedidos.
 *
 * Fíjate que `listMine()` no recibe el usuario: la identidad viaja en la cookie de
 * sesión, igual que en el navegador con `withCredentials`. La implementación HTTP
 * reenvía esa cookie a la API; la mock la lee para saber a quién responder.
 * Ninguna de las dos obliga a la página a pasar un id.
 */
export type OrdersRepository = {
  /** Pedidos del usuario autenticado. */
  listMine(): Promise<Order[]>;
  getMine(id: string): Promise<Order | null>;
};

const pick = () => selectAdapter<OrdersRepository>('orders', { http: ordersHttpRepository, mock: ordersMockRepository });

export const ordersRepository: OrdersRepository = {
  listMine: () => pick().listMine(),
  getMine: id => pick().getMine(id)
};
