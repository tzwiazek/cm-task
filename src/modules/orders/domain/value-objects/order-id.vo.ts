import { BaseId } from "#shared/domain/base-id.vo.ts";
import type { ValidationError } from "#shared/domain/domain-error.ts";
import { err, ok, type Result } from "#shared/domain/result.ts";

export class OrderId extends BaseId {
  private constructor(value: string) {
    super(value);
  }

  static create(value: string): Result<OrderId, ValidationError> {
    const validation = BaseId.validateUuid(value);
    if (validation.isErr()) {
      return err(validation.error);
    }
    return ok(new OrderId(value));
  }

  static generate(): OrderId {
    return new OrderId(BaseId.generateUuid());
  }
}
