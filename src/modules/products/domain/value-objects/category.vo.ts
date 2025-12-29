import { ValidationError } from "#shared/domain/domain-error.ts";
import { err, ok, type Result } from "#shared/domain/result.ts";

export enum ProductCategoryType {
  ELECTRONICS = "ELECTRONICS",
  CLOTHING = "CLOTHING",
  FOOD = "FOOD",
  OTHER = "OTHER",
}

export const HOLIDAY_DISCOUNT_CATEGORIES = [
  ProductCategoryType.ELECTRONICS,
  ProductCategoryType.CLOTHING,
] as const;

export class Category {
  private constructor(public readonly value: ProductCategoryType) {}

  static create(value: string): Result<Category, ValidationError> {
    const upperValue = value.toUpperCase();

    if (!Object.values(ProductCategoryType).includes(upperValue as ProductCategoryType)) {
      const validCategories = Object.values(ProductCategoryType).join(", ");
      return err(new ValidationError(`Invalid category. Valid categories: ${validCategories}`));
    }

    return ok(new Category(upperValue as ProductCategoryType));
  }

  static readonly ELECTRONICS = new Category(ProductCategoryType.ELECTRONICS);
  static readonly CLOTHING = new Category(ProductCategoryType.CLOTHING);
  static readonly FOOD = new Category(ProductCategoryType.FOOD);
  static readonly OTHER = new Category(ProductCategoryType.OTHER);

  equals(other: Category): boolean {
    return this.value === other.value;
  }

  isHolidayDiscountEligible(): boolean {
    return HOLIDAY_DISCOUNT_CATEGORIES.includes(
      this.value as (typeof HOLIDAY_DISCOUNT_CATEGORIES)[number],
    );
  }
}
