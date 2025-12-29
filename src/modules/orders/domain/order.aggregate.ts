import type { CustomerId } from "../../customers/domain/value-objects/customer-id.vo.ts";
import type { DiscountResult } from "./discount/discount-policy.ts";
import type { OrderLine } from "./order-line.entity.ts";
import type { Money } from "./value-objects/money.vo.ts";
import { OrderId } from "./value-objects/order-id.vo.ts";

interface OrderProps {
  id: OrderId;
  customerId: CustomerId;
  lines: OrderLine[];
  subtotal: Money;
  total: Money;
  appliedDiscount: DiscountResult | null;
  createdAt: Date;
}

export class Order {
  private constructor(private readonly props: OrderProps) {}

  static create(
    customerId: CustomerId,
    lines: OrderLine[],
    subtotal: Money,
    total: Money,
    appliedDiscount: DiscountResult | null,
    createdAt: Date,
  ): Order {
    return new Order({
      id: OrderId.generate(),
      customerId,
      lines: [...lines],
      subtotal,
      total,
      appliedDiscount: appliedDiscount ? { ...appliedDiscount } : null,
      createdAt,
    });
  }

  static reconstitute(props: OrderProps): Order {
    return new Order({
      ...props,
      lines: [...props.lines],
      appliedDiscount: props.appliedDiscount ? { ...props.appliedDiscount } : null,
      createdAt: new Date(props.createdAt.getTime()),
    });
  }

  get id(): OrderId {
    return this.props.id;
  }

  get customerId(): CustomerId {
    return this.props.customerId;
  }

  get lines(): OrderLine[] {
    return [...this.props.lines];
  }

  get subtotal(): Money {
    return this.props.subtotal;
  }

  get total(): Money {
    return this.props.total;
  }

  get appliedDiscount(): DiscountResult | null {
    return this.props.appliedDiscount ? { ...this.props.appliedDiscount } : null;
  }

  get createdAt(): Date {
    return new Date(this.props.createdAt.getTime());
  }

  get totalQuantity(): number {
    return this.props.lines.reduce((sum, line) => sum + line.quantity, 0);
  }

  equals(other: Order): boolean {
    return this.props.id.equals(other.props.id);
  }
}
