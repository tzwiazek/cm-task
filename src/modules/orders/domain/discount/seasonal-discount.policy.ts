import { isBlackFriday, isHolidaySeason } from "#shared/domain/polish-holidays.ts";
import type { Location } from "../../../customers/domain/value-objects/location.vo.ts";
import { HOLIDAY_DISCOUNT_CATEGORIES } from "../../../products/domain/value-objects/category.vo.ts";
import type { OrderLine } from "../order-line.entity.ts";
import type { DiscountPolicy, DiscountResult } from "./discount-policy.ts";

export class SeasonalDiscountPolicy implements DiscountPolicy {
  calculate(lines: OrderLine[], _location: Location, currentDate: Date): DiscountResult | null {
    if (isBlackFriday(currentDate)) {
      return {
        type: "BLACK_FRIDAY",
        percentage: 25,
        description: "Black Friday Sale: 25% off all products",
      };
    }

    if (isHolidaySeason(currentDate)) {
      const hasEligibleProducts = lines.some((line) => line.category.isHolidayDiscountEligible());

      if (hasEligibleProducts) {
        const eligibleCategories = HOLIDAY_DISCOUNT_CATEGORIES.join(", ");
        return {
          type: "HOLIDAY_SALES",
          percentage: 15,
          description: `Holiday Sales: 15% off on ${eligibleCategories}`,
        };
      }
    }

    return null;
  }
}
