import { ValidationError } from "#shared/domain/domain-error.ts";
import { err, ok, type Result } from "#shared/domain/result.ts";

export class Money {
  private constructor(private readonly cents: number) {}

  static fromAmount(amount: number): Result<Money, ValidationError> {
    if (typeof amount !== "number" || Number.isNaN(amount)) {
      return err(new ValidationError("Amount must be a valid number"));
    }
    if (amount < 0) {
      return err(new ValidationError("Amount cannot be negative"));
    }
    return ok(new Money(Math.round(amount * 100)));
  }

  static zero(): Money {
    return new Money(0);
  }

  private static fromCents(cents: number): Money {
    return new Money(cents);
  }

  get amount(): number {
    return this.cents / 100;
  }

  add(other: Money): Money {
    return Money.fromCents(this.cents + other.cents);
  }

  multiply(factor: number): Money {
    return Money.fromCents(Math.round(this.cents * factor));
  }

  applyPercentage(percentage: number): Money {
    return this.multiply(1 + percentage / 100);
  }

  applyDiscount(discountPercent: number): Result<Money, ValidationError> {
    if (discountPercent < 0 || discountPercent > 100) {
      return err(new ValidationError("Discount must be between 0 and 100"));
    }
    return ok(this.multiply(1 - discountPercent / 100));
  }

  equals(other: Money): boolean {
    return this.cents === other.cents;
  }

  isGreaterThan(other: Money): boolean {
    return this.cents > other.cents;
  }

  isLessThan(other: Money): boolean {
    return this.cents < other.cents;
  }
}
