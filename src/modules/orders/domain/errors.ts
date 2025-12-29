import { DomainError } from "#shared/domain/domain-error.ts";

export class InsufficientStockForOrderError extends DomainError {
  readonly code = "INSUFFICIENT_STOCK_FOR_ORDER";

  constructor(
    public readonly productId: string,
    public readonly available: number,
    public readonly requested: number,
  ) {
    super(
      `Insufficient stock for product ${productId}. Available: ${available}, requested: ${requested}`,
    );
  }
}

export class CustomerNotFoundError extends DomainError {
  readonly code = "CUSTOMER_NOT_FOUND";

  constructor(customerId: string) {
    super(`Customer with id '${customerId}' not found`);
  }
}

export class EmptyOrderError extends DomainError {
  readonly code = "EMPTY_ORDER";

  constructor() {
    super("Order must contain at least one product");
  }
}

export class ProductNotFoundForOrderError extends DomainError {
  readonly code = "PRODUCT_NOT_FOUND_FOR_ORDER";

  constructor(productId: string) {
    super(`Product with id '${productId}' not found`);
  }
}
