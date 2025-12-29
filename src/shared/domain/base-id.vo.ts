import { randomUUID } from "node:crypto";
import { ValidationError } from "./domain-error.ts";
import { err, ok, type Result } from "./result.ts";

export const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export abstract class BaseId {
  protected constructor(public readonly value: string) {}

  equals(other: BaseId): boolean {
    if (!(other instanceof this.constructor)) {
      return false;
    }
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }

  protected static validateUuid(value: string): Result<string, ValidationError> {
    if (!UUID_REGEX.test(value)) {
      return err(new ValidationError(`Invalid UUID format: ${value}`));
    }
    return ok(value);
  }

  protected static generateUuid(): string {
    return randomUUID();
  }
}
