import { describe, expect, it } from "vitest";
import { Money } from "../../../../../src/modules/orders/domain/value-objects/money.vo.js";

describe("Money", () => {
  describe("creating money from amount", () => {
    it("stores $99.99 correctly to avoid floating point errors", () => {
      const result = Money.fromAmount(99.99);
      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.amount).toBe(99.99);
      }
    });

    it("correctly adds $0.10 + $0.20 = $0.30 without precision loss", () => {
      const a = Money.fromAmount(0.1);
      const b = Money.fromAmount(0.2);
      expect(a.isOk() && b.isOk()).toBe(true);
      if (a.isOk() && b.isOk()) {
        const sum = a.value.add(b.value);
        expect(sum.amount).toBe(0.3);
      }
    });

    it("rejects negative amounts", () => {
      const result = Money.fromAmount(-10);
      expect(result.isErr()).toBe(true);
    });

    it("allows zero for free products or full discounts", () => {
      const result = Money.fromAmount(0);
      expect(result.isOk()).toBe(true);
    });
  });

  describe("applying discounts", () => {
    it("reduces $100 by 25% to $75", () => {
      const money = Money.fromAmount(100);
      if (money.isOk()) {
        const discounted = money.value.applyDiscount(25);
        expect(discounted.isOk()).toBe(true);
        if (discounted.isOk()) {
          expect(discounted.value.amount).toBe(75);
        }
      }
    });

    it("rejects discounts over 100% as invalid", () => {
      const money = Money.fromAmount(100);
      if (money.isOk()) {
        const result = money.value.applyDiscount(101);
        expect(result.isErr()).toBe(true);
      }
    });

    it("rejects negative discounts as invalid", () => {
      const money = Money.fromAmount(100);
      if (money.isOk()) {
        const result = money.value.applyDiscount(-10);
        expect(result.isErr()).toBe(true);
      }
    });
  });

  describe("arithmetic operations", () => {
    it("multiplies $33.33 x 3 = $99.99 without precision loss", () => {
      const money = Money.fromAmount(33.33);
      if (money.isOk()) {
        const result = money.value.multiply(3);
        expect(result.amount).toBe(99.99);
      }
    });
  });
});
