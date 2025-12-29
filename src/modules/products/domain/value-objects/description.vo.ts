import { ValidationError } from "#shared/domain/domain-error.ts";
import { err, ok, type Result } from "#shared/domain/result.ts";

const MAX_LENGTH = 50;

export class Description {
  private constructor(public readonly value: string) {}

  static create(value: string): Result<Description, ValidationError> {
    if (typeof value !== "string") {
      return err(new ValidationError("Description must be a string"));
    }

    const trimmed = value.trim();

    if (trimmed.length === 0) {
      return err(new ValidationError("Description is required"));
    }

    if (trimmed.length > MAX_LENGTH) {
      return err(new ValidationError(`Description cannot exceed ${MAX_LENGTH} characters`));
    }

    return ok(new Description(trimmed));
  }

  equals(other: Description): boolean {
    return this.value === other.value;
  }
}
