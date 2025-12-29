import { describe, expect, it } from "vitest";
import { Product } from "../../../../../src/modules/products/domain/product.aggregate.js";
import { Category } from "../../../../../src/modules/products/domain/value-objects/category.vo.js";
import { Description } from "../../../../../src/modules/products/domain/value-objects/description.vo.js";
import { Price } from "../../../../../src/modules/products/domain/value-objects/price.vo.js";
import { ProductName } from "../../../../../src/modules/products/domain/value-objects/product-name.vo.js";
import { Stock } from "../../../../../src/modules/products/domain/value-objects/stock.vo.js";

const testDate = new Date("2024-01-01T00:00:00Z");

function createValidProduct(overrides?: { stock?: number; price?: number }) {
  const nameResult = ProductName.create("Test Product");
  const descResult = Description.create("Test Description");
  const priceResult = Price.create(overrides?.price ?? 100);
  const stockResult = Stock.create(overrides?.stock ?? 10);

  if (nameResult.isErr() || descResult.isErr() || priceResult.isErr() || stockResult.isErr()) {
    throw new Error("Failed to create test product");
  }

  return Product.create({
    name: nameResult.value,
    description: descResult.value,
    price: priceResult.value,
    stock: stockResult.value,
    category: Category.ELECTRONICS,
    now: testDate,
  });
}

describe("Product", () => {
  describe("creating a new product", () => {
    it("stores all product details correctly", () => {
      const product = createValidProduct();

      expect(product.name.value).toBe("Test Product");
      expect(product.description.value).toBe("Test Description");
      expect(product.price.value).toBe(100);
      expect(product.stock.value).toBe(10);
    });

    it("assigns unique ID to each product", () => {
      const product1 = createValidProduct();
      const product2 = createValidProduct();

      expect(product1.id.value).not.toBe(product2.id.value);
    });
  });

  describe("restocking inventory", () => {
    it("adds units to current stock", () => {
      const product = createValidProduct({ stock: 10 });
      const result = product.restock(5, testDate);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.stock.value).toBe(15);
      }
    });

    it("rejects restocking with zero units", () => {
      const product = createValidProduct({ stock: 10 });
      const result = product.restock(0, testDate);

      expect(result.isErr()).toBe(true);
    });

    it("rejects restocking with negative units", () => {
      const product = createValidProduct({ stock: 10 });
      const result = product.restock(-5, testDate);

      expect(result.isErr()).toBe(true);
    });

    it("rejects restocking with fractional units", () => {
      const product = createValidProduct({ stock: 10 });
      const result = product.restock(2.5, testDate);

      expect(result.isErr()).toBe(true);
    });
  });

  describe("selling products", () => {
    it("reduces stock by sold quantity", () => {
      const product = createValidProduct({ stock: 10 });
      const result = product.sell(3, testDate);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.stock.value).toBe(7);
      }
    });

    it("allows selling all available stock", () => {
      const product = createValidProduct({ stock: 10 });
      const result = product.sell(10, testDate);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.stock.value).toBe(0);
      }
    });

    it("prevents selling more than available stock", () => {
      const product = createValidProduct({ stock: 10 });
      const result = product.sell(15, testDate);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect(result.error.code).toBe("INSUFFICIENT_STOCK");
      }
    });

    it("rejects selling zero units", () => {
      const product = createValidProduct({ stock: 10 });
      const result = product.sell(0, testDate);

      expect(result.isErr()).toBe(true);
    });

    it("rejects selling negative units", () => {
      const product = createValidProduct({ stock: 10 });
      const result = product.sell(-5, testDate);

      expect(result.isErr()).toBe(true);
    });
  });

  describe("checking stock availability", () => {
    it("confirms when requested quantity is available", () => {
      const product = createValidProduct({ stock: 10 });

      expect(product.hasEnoughStock(5)).toBe(true);
      expect(product.hasEnoughStock(10)).toBe(true);
    });

    it("denies when requested quantity exceeds stock", () => {
      const product = createValidProduct({ stock: 10 });

      expect(product.hasEnoughStock(15)).toBe(false);
    });
  });
});
