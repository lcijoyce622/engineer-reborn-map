import { expect, test } from "vitest";
import { formatCount, formatMoney } from "../../lib/brands/format";
import type { Money } from "../../lib/brands/types";

const money = (min: number | null, max: number | null, period: Money["period"] = "once"): Money => ({
  raw: "任意",
  min,
  max,
  period,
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
