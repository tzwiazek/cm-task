import { BaseId } from "#shared/domain/base-id.vo.ts";
import type { ValidationError } from "#shared/domain/domain-error.ts";
import { err, ok, type Result } from "#shared/domain/result.ts";

export class ProductId extends BaseId {
  private constructor(value: string) {
    super(value);
  }

  static create(value: string): Result<ProductId, ValidationError> {
    const validation = BaseId.validateUuid(value);
    if (validation.isErr()) {
      return err(validation.error);
    }
    return ok(new ProductId(value));
  }

  static generate(): ProductId {
    return new ProductId(BaseId.generateUuid());
  }
}
