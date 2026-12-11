import 'server-only';
import { mockLatency } from '@/lib/mock';
import { getCurrentUser } from '@/features/auth/session';
import ordersPayload from './mocks/orders.json';
import { parseOrderList } from './orders.dto';
import type { OrdersRepository } from './orders.repository';

/**
 * Implementación mock de una API privada.
 *
 * Imita el comportamiento que importa: responde SEGÚN QUIÉN consulta. La identidad
 * sale de la sesión (la cookie), no de un parámetro, igual que haría la API real;
 * así la página no se escribe distinto según la fuente de datos.
 *
 * El JSON crudo trae `user_id` —un detalle del almacenamiento, no del dominio— que
 * se usa para filtrar y después se descarta en el mapper.
 */

type RawOrder = { user_id: string } & Record<string, unknown>;

const ordersOf = (userId: string): unknown[] => (ordersPayload as RawOrder[]).filter(order => order.user_id === userId);

async function currentUserId(): Promise<string | null> {
  const user = await getCurrentUser();
  return user?.userId ?? null;
}

export const ordersMockRepository: OrdersRepository = {
  async listMine() {
    await mockLatency();
    const userId = await currentUserId();
    return userId ? parseOrderList(ordersOf(userId)) : [];
  },

  async getMine(id) {
    await mockLatency();
    const userId = await currentUserId();
    if (!userId) {
      return null;
    }
    return parseOrderList(ordersOf(userId)).find(order => order.id === id) ?? null;
  }
};
