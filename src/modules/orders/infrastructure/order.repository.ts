import type { Low } from "lowdb";
import type { DatabaseSchema } from "#infrastructure/persistence/database.ts";
import type { Order } from "../domain/order.aggregate.ts";
import type { IOrderRepository } from "../domain/order.repository.ts";
import type { OrderId } from "../domain/value-objects/order-id.vo.ts";
import { OrderMapper } from "./order.mapper.ts";

export class OrderRepository implements IOrderRepository {
  constructor(private readonly db: Low<DatabaseSchema>) {}

  async findById(id: OrderId): Promise<Order | null> {
    await this.db.read();
    const schema = this.db.data.orders.find((order) => order.id === id.value);

    if (!schema) {
      return null;
    }

    return OrderMapper.toDomain(schema);
  }

  async save(order: Order): Promise<void> {
    await this.db.read();

    const schema = OrderMapper.toSchema(order);
    const index = this.db.data.orders.findIndex((order) => order.id === schema.id);

    if (index === -1) {
      this.db.data.orders.push(schema);
    } else {
      this.db.data.orders[index] = schema;
    }

    await this.db.write();
  }
}
