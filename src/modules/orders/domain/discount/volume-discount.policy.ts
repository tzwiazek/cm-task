import type { Location } from "../../../customers/domain/value-objects/location.vo.ts";
import type { OrderLine } from "../order-line.entity.ts";
import type { DiscountPolicy, DiscountResult } from "./discount-policy.ts";

const VOLUME_THRESHOLDS = [
  { minUnits: 50, percentage: 30 },
  { minUnits: 10, percentage: 20 },
  { minUnits: 5, percentage: 10 },
] as const;

export class VolumeDiscountPolicy implements DiscountPolicy {
  calculate(lines: OrderLine[], _location: Location, _currentDate: Date): DiscountResult | null {
    const totalQuantity = lines.reduce((sum, line) => sum + line.quantity, 0);

    for (const threshold of VOLUME_THRESHOLDS) {
      if (totalQuantity >= threshold.minUnits) {
        return {
          type: "VOLUME_DISCOUNT",
          percentage: threshold.percentage,
          description: `Volume discount: ${threshold.percentage}% off for ${threshold.minUnits}+ units`,
        };
      }
    }

    return null;
  }
}
