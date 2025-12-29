import type { Location } from "../../../customers/domain/value-objects/location.vo.ts";
import type { OrderLine } from "../order-line.entity.ts";

export interface DiscountResult {
  type: string;
  percentage: number;
  description: string;
}

export interface DiscountPolicy {
  calculate(lines: OrderLine[], location: Location, currentDate: Date): DiscountResult | null;
}
