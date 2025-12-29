import type { Quantity } from "#shared/domain/quantity.vo.ts";
import type { CustomerId } from "../../../../customers/domain/value-objects/customer-id.vo.ts";
import type { ProductId } from "../../../../products/domain/value-objects/product-id.vo.ts";

export interface OrderProductItem {
  productId: ProductId;
  quantity: Quantity;
}

export class CreateOrderCommand {
  constructor(
    readonly customerId: CustomerId,
    readonly products: OrderProductItem[],
  ) {}
}
