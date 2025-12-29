import { ValidationError } from "#shared/domain/domain-error.ts";
import { err, ok, type Result } from "#shared/domain/result.ts";

export class Stock {
  private constructor(public readonly value: number) {}

  static create(value: number): Result<Stock, ValidationError> {
    if (typeof value !== "number" || Number.isNaN(value)) {
      return err(new ValidationError("Stock must be a valid number"));
    }

    if (!Number.isInteger(value)) {
      return err(new ValidationError("Stock must be an integer"));
    }

    if (value < 0) {
      return err(new ValidationError("Stock cannot be negative"));
    }

    return ok(new Stock(value));
  }

  static zero(): Stock {
    return new Stock(0);
  }

  equals(other: Stock): boolean {
    return this.value === other.value;
  }

  increase(amount: number): Result<Stock, ValidationError> {
    if (amount <= 0) {
      return err(new ValidationError("Restock amount must be positive"));
    }

    if (!Number.isInteger(amount)) {
      return err(new ValidationError("Restock amount must be an integer"));
    }

    return ok(new Stock(this.value + amount));
  }

  decrease(amount: number): Result<Stock, ValidationError> {
    if (amount <= 0) {
      return err(new ValidationError("Sell amount must be positive"));
    }

    if (!Number.isInteger(amount)) {
      return err(new ValidationError("Sell amount must be an integer"));
    }

    if (amount > this.value) {
      return err(
        new ValidationError(`Insufficient stock. Available: ${this.value}, requested: ${amount}`),
      );
    }

    return ok(new Stock(this.value - amount));
  }

  hasEnough(amount: number): boolean {
    return this.value >= amount;
  }
}
