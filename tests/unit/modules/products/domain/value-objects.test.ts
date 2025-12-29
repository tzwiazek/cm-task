import { describe, expect, it } from "vitest";
import {
  Category,
  ProductCategoryType,
} from "../../../../../src/modules/products/domain/value-objects/category.vo.js";
import { Description } from "../../../../../src/modules/products/domain/value-objects/description.vo.js";
import { Price } from "../../../../../src/modules/products/domain/value-objects/price.vo.js";
import { ProductName } from "../../../../../src/modules/products/domain/value-objects/product-name.vo.js";
import { Stock } from "../../../../../src/modules/products/domain/value-objects/stock.vo.js";

describe("ProductName", () => {
  it("accepts valid product name", () => {
    const result = ProductName.create("Valid Name");
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.value).toBe("Valid Name");
    }
  });

  it("automatically trims whitespace from name", () => {
    const result = ProductName.create("  Trimmed  ");
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.value).toBe("Trimmed");
    }
  });

  it("rejects empty product name", () => {
    const result = ProductName.create("");
    expect(result.isErr()).toBe(true);
  });

  it("rejects whitespace-only product name", () => {
    const result = ProductName.create("   ");
    expect(result.isErr()).toBe(true);
  });

  it("rejects names longer than 50 characters", () => {
    const result = ProductName.create("a".repeat(51));
    expect(result.isErr()).toBe(true);
  });

  it("accepts name with exactly 50 characters", () => {
    const result = ProductName.create("a".repeat(50));
    expect(result.isOk()).toBe(true);
  });
});

describe("Description", () => {
  it("accepts valid description", () => {
    const result = Description.create("Valid description");
    expect(result.isOk()).toBe(true);
  });

  it("rejects empty description", () => {
    const result = Description.create("");
    expect(result.isErr()).toBe(true);
  });

  it("rejects descriptions longer than 50 characters", () => {
    const result = Description.create("a".repeat(51));
    expect(result.isErr()).toBe(true);
  });
});

describe("Price", () => {
  it("accepts valid price", () => {
    const result = Price.create(99.99);
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.value).toBe(99.99);
    }
  });

  it("rounds price to 2 decimal places", () => {
    const result = Price.create(10.999);
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.value).toBe(11);
    }
  });

  it("rejects zero price", () => {
    const result = Price.create(0);
    expect(result.isErr()).toBe(true);
  });

  it("rejects negative price", () => {
    const result = Price.create(-10);
    expect(result.isErr()).toBe(true);
  });

  describe("discount application", () => {
    it("reduces $100 by 10% to $90", () => {
      const priceResult = Price.create(100);
      expect(priceResult.isOk()).toBe(true);
      if (priceResult.isOk()) {
        const result = priceResult.value.applyDiscount(10);
        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.value).toBe(90);
        }
      }
    });

    it("reduces $100 by 25% to $75", () => {
      const priceResult = Price.create(100);
      expect(priceResult.isOk()).toBe(true);
      if (priceResult.isOk()) {
        const result = priceResult.value.applyDiscount(25);
        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.value).toBe(75);
        }
      }
    });
  });
});

describe("Stock", () => {
  it("accepts valid stock quantity", () => {
    const result = Stock.create(10);
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.value).toBe(10);
    }
  });

  it("allows zero stock for out-of-stock products", () => {
    const result = Stock.create(0);
    expect(result.isOk()).toBe(true);
  });

  it("rejects negative stock", () => {
    const result = Stock.create(-1);
    expect(result.isErr()).toBe(true);
  });

  it("rejects fractional stock quantities", () => {
    const result = Stock.create(10.5);
    expect(result.isErr()).toBe(true);
  });

  describe("restocking", () => {
    it("adds units to current stock", () => {
      const stockResult = Stock.create(10);
      expect(stockResult.isOk()).toBe(true);
      if (stockResult.isOk()) {
        const result = stockResult.value.increase(5);
        if (result.isOk()) {
          expect(result.value.value).toBe(15);
        }
      }
    });
  });

  describe("selling", () => {
    it("removes units from current stock", () => {
      const stockResult = Stock.create(10);
      expect(stockResult.isOk()).toBe(true);
      if (stockResult.isOk()) {
        const result = stockResult.value.decrease(3);
        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.value).toBe(7);
        }
      }
    });

    it("prevents selling more than available stock", () => {
      const stockResult = Stock.create(10);
      expect(stockResult.isOk()).toBe(true);
      if (stockResult.isOk()) {
        const result = stockResult.value.decrease(15);
        expect(result.isErr()).toBe(true);
      }
    });
  });
});

describe("Category", () => {
  it("accepts valid category", () => {
    const result = Category.create("ELECTRONICS");
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.value).toBe(ProductCategoryType.ELECTRONICS);
    }
  });

  it("accepts category in any case", () => {
    const result = Category.create("electronics");
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.value).toBe(ProductCategoryType.ELECTRONICS);
    }
  });

  it("rejects unknown category", () => {
    const result = Category.create("INVALID");
    expect(result.isErr()).toBe(true);
  });

  describe("holiday discount eligibility", () => {
    it("electronics qualifies for holiday discount", () => {
      expect(Category.ELECTRONICS.isHolidayDiscountEligible()).toBe(true);
    });

    it("clothing qualifies for holiday discount", () => {
      expect(Category.CLOTHING.isHolidayDiscountEligible()).toBe(true);
    });

    it("food does not qualify for holiday discount", () => {
      expect(Category.FOOD.isHolidayDiscountEligible()).toBe(false);
    });

    it("other categories do not qualify for holiday discount", () => {
      expect(Category.OTHER.isHolidayDiscountEligible()).toBe(false);
    });
  });
});
