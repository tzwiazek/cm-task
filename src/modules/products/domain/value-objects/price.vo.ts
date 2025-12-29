import { ValidationError } from "#shared/domain/domain-error.ts";
import { err, ok, type Result } from "#shared/domain/result.ts";

export class Price {
  private constructor(public readonly value: number) {}

  static create(value: number): Result<Price, ValidationError> {
    if (typeof value !== "number" || Number.isNaN(value)) {
      return err(new ValidationError("Price must be a valid number"));
    }

    if (value <= 0) {
      return err(new ValidationError("Price must be positive"));
    }

    const rounded = Math.round(value * 100) / 100;
    return ok(new Price(rounded));
  }

  equals(other: Price): boolean {
    return this.value === other.value;
  }

  applyPercentage(percentage: number): Price {
    const newValue = this.value * (1 + percentage / 100);
    const rounded = Math.round(newValue * 100) / 100;
    return new Price(rounded);
  }

  applyDiscount(discountPercent: number): Result<Price, ValidationError> {
    if (discountPercent < 0 || discountPercent > 100) {
      return err(new ValidationError("Discount must be between 0 and 100"));
    }
    return ok(this.applyPercentage(-discountPercent));
  }

  multiply(quantity: number): Price {
    const newValue = Math.round(this.value * quantity * 100) / 100;
    return new Price(newValue);
  }

  add(other: Price): Price {
    const newValue = Math.round((this.value + other.value) * 100) / 100;
    return new Price(newValue);
  }
}
