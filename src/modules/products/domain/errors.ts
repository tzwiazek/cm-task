import { DomainError } from "#shared/domain/domain-error.ts";

export class InsufficientStockError extends DomainError {
  readonly code = "INSUFFICIENT_STOCK";

  constructor(productId: string, available: number, requested: number) {
    super(
      `Insufficient stock for product ${productId}. Available: ${available}, requested: ${requested}`,
    );
  }
}

export class ProductNotFoundError extends DomainError {
  readonly code = "PRODUCT_NOT_FOUND";

  constructor(productId: string) {
    super(`Product with id '${productId}' not found`);
  }
}
