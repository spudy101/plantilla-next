import { z } from 'zod';
import type { Order, OrderStatus } from './types';

/**
 * FRONTERA con la API privada de pedidos.
 *
 * La API habla en snake_case y con estados en minúscula; el dominio no. Esta
 * traducción existe para que ese detalle no se filtre a los componentes: si el
 * backend renombra un campo, se arregla acá.
 */

const statusDto = z.enum(['pending', 'paid', 'shipped', 'delivered', 'cancelled']);

const orderItemDto = z.object({
  product_id: z.union([z.number(), z.string()]),
  name: z.string(),
  qty: z.number().int().positive(),
  unit_price: z.number().nonnegative()
});

const orderDto = z.object({
  order_id: z.union([z.number(), z.string()]),
  reference: z.string(),
  status: statusDto,
  placed_at: z.string(),
  currency: z.string().default('CLP'),
  shipping_cost: z.number().nonnegative().default(0),
  items: z.array(orderItemDto)
});

const orderListDto = z.array(orderDto);

type OrderDto = z.infer<typeof orderDto>;

const toStatus = (status: z.infer<typeof statusDto>): OrderStatus => status.toUpperCase() as OrderStatus;

const toOrder = (dto: OrderDto): Order => ({
  id: String(dto.order_id),
  reference: dto.reference,
  status: toStatus(dto.status),
  placedAt: dto.placed_at,
  currency: dto.currency,
  shippingCost: dto.shipping_cost,
  items: dto.items.map(item => ({
    productId: String(item.product_id),
    name: item.name,
    quantity: item.qty,
    unitPrice: item.unit_price
  }))
});

export const parseOrderList = (payload: unknown): Order[] => orderListDto.parse(payload).map(toOrder);

export const parseOrder = (payload: unknown): Order => toOrder(orderDto.parse(payload));
