import { unwrapOrThrow } from "#shared/domain/result.ts";
import { CustomerId } from "../../customers/domain/value-objects/customer-id.vo.ts";
import { Category } from "../../products/domain/value-objects/category.vo.ts";
import { ProductId } from "../../products/domain/value-objects/product-id.vo.ts";
import type { DiscountResult } from "../domain/discount/discount-policy.ts";
import { Order } from "../domain/order.aggregate.ts";
import { OrderLine } from "../domain/order-line.entity.ts";
import { Money } from "../domain/value-objects/money.vo.ts";
import { OrderId } from "../domain/value-objects/order-id.vo.ts";

export interface OrderLineSchema {
  productId: string;
  productName: string;
  category: string;
  unitPrice: number;
  quantity: number;
}

export interface OrderSchema {
  id: string;
  customerId: string;
  lines: OrderLineSchema[];
  subtotal: number;
  total: number;
  appliedDiscount: DiscountResult | null;
  createdAt: string;
}

export class OrderMapper {
  static toDomain(schema: OrderSchema): Order {
    const id = unwrapOrThrow(OrderId.create(schema.id), "order id", schema.id);
    const customerId = unwrapOrThrow(
      CustomerId.create(schema.customerId),
      "customer id",
      schema.customerId,
    );

    const lines: OrderLine[] = schema.lines.map((lineSchema) => {
      const productId = unwrapOrThrow(
        ProductId.create(lineSchema.productId),
        "product id",
        lineSchema.productId,
      );
      const category = unwrapOrThrow(
        Category.create(lineSchema.category),
        "category",
        lineSchema.category,
      );

      return unwrapOrThrow(
        OrderLine.create(
          productId,
          lineSchema.productName,
          category,
          lineSchema.unitPrice,
          lineSchema.quantity,
        ),
        "order line",
        lineSchema,
      );
    });

    const subtotal = unwrapOrThrow(Money.fromAmount(schema.subtotal), "subtotal", schema.subtotal);
    const total = unwrapOrThrow(Money.fromAmount(schema.total), "total", schema.total);

    return Order.reconstitute({
      id,
      customerId,
      lines,
      subtotal,
      total,
      appliedDiscount: schema.appliedDiscount,
      createdAt: new Date(schema.createdAt),
    });
  }

  static toSchema(order: Order): OrderSchema {
    return {
      id: order.id.value,
      customerId: order.customerId.value,
      lines: order.lines.map((line) => ({
        productId: line.productId.value,
        productName: line.productName,
        category: line.category.value,
        unitPrice: line.unitPrice.amount,
        quantity: line.quantity,
      })),
      subtotal: order.subtotal.amount,
      total: order.total.amount,
      appliedDiscount: order.appliedDiscount,
      createdAt: order.createdAt.toISOString(),
    };
  }
}
