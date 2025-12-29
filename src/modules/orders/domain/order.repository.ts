import type { Order } from "./order.aggregate.ts";
import type { OrderId } from "./value-objects/order-id.vo.ts";

export interface IOrderRepository {
  findById(id: OrderId): Promise<Order | null>;
  save(order: Order): Promise<void>;
}
