import type { Location } from "../../../customers/domain/value-objects/location.vo.ts";
import type { OrderLine } from "../order-line.entity.ts";
import { Money } from "../value-objects/money.vo.ts";
import type { DiscountPolicy, DiscountResult } from "./discount-policy.ts";
import { LocationPricingPolicy } from "./location-pricing.policy.ts";
import { SeasonalDiscountPolicy } from "./seasonal-discount.policy.ts";
import { VolumeDiscountPolicy } from "./volume-discount.policy.ts";

export interface FinalDiscountResult {
  appliedDiscount: DiscountResult | null;
  allDiscounts: DiscountResult[];
  subtotal: Money;
  total: Money;
  savings: Money;
}

export class DiscountCalculator {
  private readonly policies: DiscountPolicy[];

  constructor(policies?: DiscountPolicy[]) {
    this.policies = policies ?? [
      new VolumeDiscountPolicy(),
      new SeasonalDiscountPolicy(),
      new LocationPricingPolicy(),
    ];
  }

  calculate(lines: OrderLine[], location: Location, currentDate: Date): FinalDiscountResult {
    const subtotal = lines.reduce((sum, line) => sum.add(line.lineTotal), Money.zero());

    const allDiscounts: DiscountResult[] = [];

    for (const policy of this.policies) {
      const result = policy.calculate(lines, location, currentDate);
      if (result) {
        allDiscounts.push(result);
      }
    }

    const bestDiscount = allDiscounts.reduce<DiscountResult | null>((best, current) => {
      if (!best) return current;
      return current.percentage > best.percentage ? current : best;
    }, null);

    let total: Money;
    let appliedDiscount: DiscountResult | null = null;

    if (bestDiscount) {
      appliedDiscount = bestDiscount;

      if (bestDiscount.percentage >= 0) {
        const discountResult = subtotal.applyDiscount(bestDiscount.percentage);
        total = discountResult.isOk() ? discountResult.value : subtotal;
      } else {
        total = subtotal.applyPercentage(-bestDiscount.percentage);
      }
    } else {
      total = subtotal;
    }

    const savingsAmount = subtotal.amount - total.amount;
    const savingsResult = Money.fromAmount(Math.max(0, savingsAmount));
    const savings = savingsResult.isOk() ? savingsResult.value : Money.zero();

    return {
      appliedDiscount,
      allDiscounts,
      subtotal,
      total,
      savings,
    };
  }
}
