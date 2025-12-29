import { ValidationError } from "./domain-error.ts";
import { err, ok, type Result } from "./result.ts";

export class Quantity {
  private constructor(public readonly value: number) {}

  static create(value: number): Result<Quantity, ValidationError> {
    if (typeof value !== "number" || Number.isNaN(value)) {
      return err(new ValidationError("Quantity must be a valid number"));
    }

    if (!Number.isInteger(value)) {
      return err(new ValidationError("Quantity must be an integer"));
    }

    if (value <= 0) {
      return err(new ValidationError("Quantity must be positive"));
    }

    return ok(new Quantity(value));
  }

  equals(other: Quantity): boolean {
    return this.value === other.value;
  }

  add(other: Quantity): Quantity {
    return new Quantity(this.value + other.value);
  }

  isGreaterThan(other: Quantity): boolean {
    return this.value > other.value;
  }
}
