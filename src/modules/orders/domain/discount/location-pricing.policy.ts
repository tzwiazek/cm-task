import type { Location } from "../../../customers/domain/value-objects/location.vo.ts";
import { LocationType } from "../../../customers/domain/value-objects/location.vo.ts";
import type { OrderLine } from "../order-line.entity.ts";
import type { DiscountPolicy, DiscountResult } from "./discount-policy.ts";

export class LocationPricingPolicy implements DiscountPolicy {
  calculate(_lines: OrderLine[], location: Location, _currentDate: Date): DiscountResult | null {
    const adjustment = location.getPricingAdjustment();

    if (adjustment === 0) {
      return null;
    }

    const locationType = location.value;

    if (locationType === LocationType.EU) {
      return {
        type: "LOCATION_EU_VAT",
        percentage: -adjustment,
        description: "EU VAT: 15% added",
      };
    }

    if (locationType === LocationType.ASIA) {
      return {
        type: "LOCATION_ASIA_DISCOUNT",
        percentage: Math.abs(adjustment),
        description: "Asia logistics discount: 5% off",
      };
    }

    return null;
  }
}
