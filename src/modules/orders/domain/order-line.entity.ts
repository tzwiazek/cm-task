import { ValidationError } from "#shared/domain/domain-error.ts";
import { err, ok, type Result } from "#shared/domain/result.ts";
import type { Category } from "../../products/domain/value-objects/category.vo.ts";
import type { ProductId } from "../../products/domain/value-objects/product-id.vo.ts";
import { Money } from "./value-objects/money.vo.ts";

interface OrderLineProps {
  productId: ProductId;
  productName: string;
  category: Category;
  unitPrice: Money;
  quantity: number;
}

export class OrderLine {
  private constructor(private readonly props: OrderLineProps) {}

  static create(
    productId: ProductId,
    productName: string,
    category: Category,
    unitPrice: number,
    quantity: number,
  ): Result<OrderLine, ValidationError> {
    if (quantity <= 0) {
      return err(new ValidationError("Quantity must be positive"));
    }

    const moneyResult = Money.fromAmount(unitPrice);
    if (moneyResult.isErr()) {
      return err(moneyResult.error);
    }

    return ok(
      new OrderLine({
        productId,
        productName,
        category,
        unitPrice: moneyResult.value,
        quantity,
      }),
    );
  }

  get productId(): ProductId {
    return this.props.productId;
  }

  get productName(): string {
    return this.props.productName;
  }

  get category(): Category {
    return this.props.category;
  }

  get unitPrice(): Money {
    return this.props.unitPrice;
  }

  get quantity(): number {
    return this.props.quantity;
  }

  get lineTotal(): Money {
    return this.props.unitPrice.multiply(this.props.quantity);
  }
}
