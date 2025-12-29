import { describe, expect, it } from "vitest";
import { Location } from "../../../../../../src/modules/customers/domain/value-objects/location.vo.js";
import { DiscountCalculator } from "../../../../../../src/modules/orders/domain/discount/discount-calculator.js";
import { OrderLine } from "../../../../../../src/modules/orders/domain/order-line.entity.js";
import { Category } from "../../../../../../src/modules/products/domain/value-objects/category.vo.js";
import { ProductId } from "../../../../../../src/modules/products/domain/value-objects/product-id.vo.js";

function createOrderLine(
  quantity: number,
  unitPrice: number,
  category = Category.ELECTRONICS,
): OrderLine {
  const result = OrderLine.create(
    ProductId.generate(),
    "Test Product",
    category,
    unitPrice,
    quantity,
  );
  if (result.isErr()) throw new Error(`Failed to create OrderLine: ${result.error.message}`);
  return result.value;
}

describe("Discount Calculator", () => {
  const calculator = new DiscountCalculator();
  const regularDay = new Date(2024, 5, 15);

  describe("volume discounts for bulk purchases", () => {
    it("charges full price for orders under 5 units", () => {
      const lines = [createOrderLine(4, 100)];
      const result = calculator.calculate(lines, Location.US, regularDay);

      expect(result.appliedDiscount).toBeNull();
      expect(result.total.amount).toBe(400);
    });

    it("gives 10% off when customer buys 5 or more units", () => {
      const lines = [createOrderLine(5, 100)];
      const result = calculator.calculate(lines, Location.US, regularDay);

      expect(result.appliedDiscount?.type).toBe("VOLUME_DISCOUNT");
      expect(result.appliedDiscount?.percentage).toBe(10);
      expect(result.total.amount).toBe(450);
    });

    it("gives 20% off when customer buys 10 or more units", () => {
      const lines = [createOrderLine(10, 100)];
      const result = calculator.calculate(lines, Location.US, regularDay);

      expect(result.appliedDiscount?.percentage).toBe(20);
      expect(result.total.amount).toBe(800);
    });

    it("gives 30% off for wholesale orders of 50+ units", () => {
      const lines = [createOrderLine(50, 100)];
      const result = calculator.calculate(lines, Location.US, regularDay);

      expect(result.appliedDiscount?.percentage).toBe(30);
      expect(result.total.amount).toBe(3500);
    });

    it("counts total quantity across all products in cart", () => {
      const lines = [createOrderLine(3, 100), createOrderLine(3, 100)];
      const result = calculator.calculate(lines, Location.US, regularDay);

      expect(result.appliedDiscount?.percentage).toBe(10);
    });

    describe("discount threshold boundaries", () => {
      it("4 units = no discount, 5 units = 10% discount", () => {
        const four = calculator.calculate([createOrderLine(4, 100)], Location.US, regularDay);
        const five = calculator.calculate([createOrderLine(5, 100)], Location.US, regularDay);

        expect(four.appliedDiscount).toBeNull();
        expect(five.appliedDiscount?.percentage).toBe(10);
      });

      it("9 units = 10% discount, 10 units = 20% discount", () => {
        const nine = calculator.calculate([createOrderLine(9, 100)], Location.US, regularDay);
        const ten = calculator.calculate([createOrderLine(10, 100)], Location.US, regularDay);

        expect(nine.appliedDiscount?.percentage).toBe(10);
        expect(ten.appliedDiscount?.percentage).toBe(20);
      });

      it("49 units = 20% discount, 50 units = 30% discount", () => {
        const fortyNine = calculator.calculate([createOrderLine(49, 100)], Location.US, regularDay);
        const fifty = calculator.calculate([createOrderLine(50, 100)], Location.US, regularDay);

        expect(fortyNine.appliedDiscount?.percentage).toBe(20);
        expect(fifty.appliedDiscount?.percentage).toBe(30);
      });
    });
  });

  describe("seasonal promotions", () => {
    it("applies 25% Black Friday discount on all products", () => {
      const blackFriday = new Date(2024, 10, 29);
      const lines = [createOrderLine(1, 100)];
      const result = calculator.calculate(lines, Location.US, blackFriday);

      expect(result.appliedDiscount?.type).toBe("BLACK_FRIDAY");
      expect(result.appliedDiscount?.percentage).toBe(25);
      expect(result.total.amount).toBe(75);
    });

    it("applies 15% Holiday discount on electronics and clothing", () => {
      const christmas = new Date(2024, 11, 25);
      const lines = [createOrderLine(1, 100, Category.ELECTRONICS)];
      const result = calculator.calculate(lines, Location.US, christmas);

      expect(result.appliedDiscount?.type).toBe("HOLIDAY_SALES");
      expect(result.appliedDiscount?.percentage).toBe(15);
    });

    it("does not apply Holiday discount on food products", () => {
      const christmas = new Date(2024, 11, 25);
      const lines = [createOrderLine(1, 100, Category.FOOD)];
      const result = calculator.calculate(lines, Location.US, christmas);

      expect(result.appliedDiscount).toBeNull();
    });

    it("applies Holiday discount to entire order if any product is eligible", () => {
      const christmas = new Date(2024, 11, 25);
      const lines = [
        createOrderLine(1, 100, Category.ELECTRONICS),
        createOrderLine(1, 100, Category.FOOD),
      ];
      const result = calculator.calculate(lines, Location.US, christmas);

      expect(result.appliedDiscount?.type).toBe("HOLIDAY_SALES");
      expect(result.appliedDiscount?.percentage).toBe(15);
    });
  });

  describe("location-based pricing", () => {
    it("uses standard pricing for US customers", () => {
      const lines = [createOrderLine(1, 100)];
      const result = calculator.calculate(lines, Location.US, regularDay);

      expect(result.appliedDiscount).toBeNull();
      expect(result.total.amount).toBe(100);
    });

    it("gives 5% discount to Asian customers due to lower logistics costs", () => {
      const lines = [createOrderLine(1, 100)];
      const result = calculator.calculate(lines, Location.ASIA, regularDay);

      expect(result.appliedDiscount?.type).toBe("LOCATION_ASIA_DISCOUNT");
      expect(result.appliedDiscount?.percentage).toBe(5);
      expect(result.total.amount).toBe(95);
    });

    it("adds 15% VAT for European customers", () => {
      const lines = [createOrderLine(1, 100)];
      const result = calculator.calculate(lines, Location.EU, regularDay);

      expect(result.appliedDiscount?.type).toBe("LOCATION_EU_VAT");
      expect(result.appliedDiscount?.percentage).toBe(-15);
      expect(result.total.amount).toBe(115);
    });
  });

  describe("discount priority - always best deal for customer", () => {
    it("chooses 20% volume discount over 5% Asia discount", () => {
      const lines = [createOrderLine(10, 100)];
      const result = calculator.calculate(lines, Location.ASIA, regularDay);

      expect(result.appliedDiscount?.type).toBe("VOLUME_DISCOUNT");
      expect(result.appliedDiscount?.percentage).toBe(20);
    });

    it("chooses 25% Black Friday over 20% volume discount", () => {
      const blackFriday = new Date(2024, 10, 29);
      const lines = [createOrderLine(10, 100)];
      const result = calculator.calculate(lines, Location.US, blackFriday);

      expect(result.appliedDiscount?.type).toBe("BLACK_FRIDAY");
      expect(result.appliedDiscount?.percentage).toBe(25);
    });

    it("chooses 30% wholesale discount over 25% Black Friday", () => {
      const blackFriday = new Date(2024, 10, 29);
      const lines = [createOrderLine(50, 100)];
      const result = calculator.calculate(lines, Location.US, blackFriday);

      expect(result.appliedDiscount?.type).toBe("VOLUME_DISCOUNT");
      expect(result.appliedDiscount?.percentage).toBe(30);
    });

    it("applies volume discount for EU customer instead of VAT increase", () => {
      const lines = [createOrderLine(5, 100)];
      const result = calculator.calculate(lines, Location.EU, regularDay);

      expect(result.appliedDiscount?.type).toBe("VOLUME_DISCOUNT");
      expect(result.appliedDiscount?.percentage).toBe(10);
    });
  });

  describe("order summary", () => {
    it("shows customer their savings on discounted order", () => {
      const lines = [createOrderLine(10, 100)];
      const result = calculator.calculate(lines, Location.US, regularDay);

      expect(result.subtotal.amount).toBe(1000);
      expect(result.total.amount).toBe(800);
      expect(result.savings.amount).toBe(200);
    });

    it("lists all available discounts for transparency", () => {
      const blackFriday = new Date(2024, 10, 29);
      const lines = [createOrderLine(10, 100, Category.ELECTRONICS)];
      const result = calculator.calculate(lines, Location.ASIA, blackFriday);

      expect(result.allDiscounts.length).toBeGreaterThanOrEqual(2);
      const types = result.allDiscounts.map((d) => d.type);
      expect(types).toContain("VOLUME_DISCOUNT");
      expect(types).toContain("BLACK_FRIDAY");
    });
  });
});
