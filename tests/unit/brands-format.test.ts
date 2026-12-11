import { expect, test } from "vitest";
import { formatArea, formatCount, formatDate, formatMoney, formatStoreCount, isMoneyDisclosed } from "../../lib/brands/format";
import type { Money } from "../../lib/brands/types";
import { TEST_FEE_SOURCE } from "./brand-builder";

const money = (min: number | null, max: number | null, period: Money["period"] = "once"): Money => ({
  raw: "任意",
  min,
  max,
  period,
  source: TEST_FEE_SOURCE,
});

test("ACT-07 金額顯示格式", () => {
  expect(formatMoney(money(800000, 1200000))).toBe("80–120 萬");
  expect(formatMoney(money(350000, null))).toBe("35 萬起");
  expect(formatMoney(money(null, null))).toBe("未公開");
  expect(formatMoney(undefined)).toBe("未公開");
  expect(formatMoney(money(800000, 800000))).toBe("80 萬");
  expect(formatMoney(money(85000, 85000))).toBe("8.5 萬");
  expect(formatMoney(money(1234567, null))).toBe("123.5 萬起");
  expect(formatMoney(money(12000000, null))).toBe("1,200 萬起");
  expect(formatMoney(money(8000, null))).toBe("8,000 元起");
  expect(formatMoney(money(8000, 12000))).toBe("8,000 元–1.2 萬");
  expect(formatMoney(money(null, 1200000))).toBe("最高 120 萬");
  expect(formatMoney(money(0, 0))).toBe("0 元");
  expect(formatMoney(money(3000, 3000, "monthly"))).toBe("每月 3,000 元");
  expect(formatMoney(money(10000, 20000, "monthly"))).toBe("每月 1–2 萬");
  expect(formatMoney(money(null, null, "monthly"))).toBe("未公開");
});

test("ACT-08 門市數千分位", () => {
  expect(formatCount(1234)).toBe("1,234");
  expect(formatCount(0)).toBe("0");
  expect(formatCount(null)).toBe("—");
});

test("ACT-03 資料更新日期用台灣時間", () => {
  expect(formatDate("2026-12-08T03:00:00Z")).toBe("2026-12-08");
  expect(formatDate("2026-12-08T11:00:00+08:00")).toBe("2026-12-08");
});

test("ERR-01 台灣時間跨日的邊界", () => {
  expect(formatDate("2026-12-08T15:59:59Z")).toBe("2026-12-08");
  expect(formatDate("2026-12-08T16:00:00Z")).toBe("2026-12-09");
  expect(formatDate("2026-12-31T16:00:00Z")).toBe("2027-01-01");
});

test("ERR-02 不是日期的字串", () => {
  expect(() => formatDate("not-a-date")).toThrow(RangeError);
  expect(() => formatDate("not-a-date")).toThrow(expect.objectContaining({ message: expect.stringContaining("not-a-date") }));
  expect(() => formatDate("")).toThrow(RangeError);
});

test("UNIT-03 門市數、坪數、金額是否公開", () => {
  expect(formatStoreCount({ direct: 5, franchise: 40 })).toBe("直營 5／加盟 40");
  expect(formatStoreCount({ direct: null, franchise: 18 })).toBe("加盟 18");
  expect(formatStoreCount({ direct: 3, franchise: null })).toBe("直營 3");
  expect(formatStoreCount({ direct: null, franchise: null })).toBe("—");
  expect(formatStoreCount({ direct: 0, franchise: 1234 })).toBe("直營 0／加盟 1,234");
  expect(formatArea({ min: 10, max: 20 })).toBe("10–20 坪");
  expect(formatArea({ min: 10, max: null })).toBe("10 坪起");
  expect(formatArea({ min: null, max: 20 })).toBe("最高 20 坪");
  expect(formatArea({ min: 8, max: 8 })).toBe("8 坪");
  expect(isMoneyDisclosed(undefined)).toBe(false);
  expect(isMoneyDisclosed(money(null, null))).toBe(false);
  expect(isMoneyDisclosed(money(null, 5))).toBe(true);
  expect(isMoneyDisclosed(money(0, null))).toBe(true);
});
