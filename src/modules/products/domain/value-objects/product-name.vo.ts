import { ValidationError } from "#shared/domain/domain-error.ts";
import { err, ok, type Result } from "#shared/domain/result.ts";

const MAX_LENGTH = 50;

export class ProductName {
  private constructor(public readonly value: string) {}

  static create(value: string): Result<ProductName, ValidationError> {
    if (typeof value !== "string") {
      return err(new ValidationError("Product name must be a string"));
    }

    const trimmed = value.trim();

    if (trimmed.length === 0) {
      return err(new ValidationError("Product name is required"));
    }

    if (trimmed.length > MAX_LENGTH) {
      return err(new ValidationError(`Product name cannot exceed ${MAX_LENGTH} characters`));
    }

    return ok(new ProductName(trimmed));
  }

  equals(other: ProductName): boolean {
    return this.value === other.value;
  }
}
