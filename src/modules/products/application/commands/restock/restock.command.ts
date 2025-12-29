import type { Quantity } from "#shared/domain/quantity.vo.ts";
import type { ProductId } from "../../../domain/value-objects/product-id.vo.ts";

export class RestockCommand {
  constructor(
    readonly productId: ProductId,
    readonly amount: Quantity,
  ) {}
}
