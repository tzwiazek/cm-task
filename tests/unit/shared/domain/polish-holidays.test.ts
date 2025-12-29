import { describe, expect, it } from "vitest";
import {
  getPolishHolidays,
  isBlackFriday,
  isHolidaySeason,
  isPolishHoliday,
} from "../../../../src/shared/domain/polish-holidays.js";

describe("Polish Holidays", () => {
  describe("holiday calendar", () => {
    it("includes all 12 Polish public holidays", () => {
      const holidays2025 = getPolishHolidays(2025);
      const holidays2026 = getPolishHolidays(2026);

      expect(holidays2025).toHaveLength(12);
      expect(holidays2026).toHaveLength(12);
    });

    it("includes all fixed-date holidays", () => {
      const holidays = getPolishHolidays(2025);
      const names = holidays.map((h) => h.name);

      expect(names).toContain("New Year");
      expect(names).toContain("Epiphany");
      expect(names).toContain("Labour Day");
      expect(names).toContain("Constitution Day");
      expect(names).toContain("Assumption of Mary");
      expect(names).toContain("All Saints Day");
      expect(names).toContain("Independence Day");
      expect(names).toContain("Christmas Day");
    });

    it("calculates Easter 2025 as April 20", () => {
      const holidays = getPolishHolidays(2025);
      const easter = holidays.find((h) => h.name === "Easter Sunday");

      expect(easter).toBeDefined();
      if (!easter) return;
      expect(easter.date.getMonth()).toBe(3);
      expect(easter.date.getDate()).toBe(20);
    });

    it("calculates Easter 2026 as April 5", () => {
      const holidays = getPolishHolidays(2026);
      const easter = holidays.find((h) => h.name === "Easter Sunday");

      expect(easter).toBeDefined();
      if (!easter) return;
      expect(easter.date.getMonth()).toBe(3);
      expect(easter.date.getDate()).toBe(5);
    });
  });

  describe("checking if date is Polish holiday", () => {
    it("recognizes Christmas Day as holiday", () => {
      expect(isPolishHoliday(new Date(2025, 11, 25))).toBe(true);
    });

    it("recognizes New Year as holiday", () => {
      expect(isPolishHoliday(new Date(2025, 0, 1))).toBe(true);
    });

    it("regular workday is not a holiday", () => {
      expect(isPolishHoliday(new Date(2025, 5, 15))).toBe(false);
    });
  });

  describe("Black Friday detection", () => {
    it("identifies Black Friday 2024 (November 29)", () => {
      expect(isBlackFriday(new Date(2024, 10, 29))).toBe(true);
    });

    it("identifies Black Friday 2025 (November 28)", () => {
      expect(isBlackFriday(new Date(2025, 10, 28))).toBe(true);
    });

    it("Thanksgiving is not Black Friday", () => {
      expect(isBlackFriday(new Date(2024, 10, 28))).toBe(false);
    });

    it("random November day is not Black Friday", () => {
      expect(isBlackFriday(new Date(2024, 10, 15))).toBe(false);
    });

    it("dates outside November are not Black Friday", () => {
      expect(isBlackFriday(new Date(2024, 5, 15))).toBe(false);
    });
  });

  describe("Christmas shopping season detection", () => {
    it("December 24 is holiday season", () => {
      expect(isHolidaySeason(new Date(2024, 11, 24))).toBe(true);
    });

    it("December 25 is holiday season", () => {
      expect(isHolidaySeason(new Date(2024, 11, 25))).toBe(true);
    });

    it("December 26 is holiday season", () => {
      expect(isHolidaySeason(new Date(2024, 11, 26))).toBe(true);
    });

    it("December 23 is too early for holiday season", () => {
      expect(isHolidaySeason(new Date(2024, 11, 23))).toBe(false);
    });

    it("December 27 is after holiday season", () => {
      expect(isHolidaySeason(new Date(2024, 11, 27))).toBe(false);
    });

    it("summer dates are not holiday season", () => {
      expect(isHolidaySeason(new Date(2024, 5, 25))).toBe(false);
    });
  });
});
