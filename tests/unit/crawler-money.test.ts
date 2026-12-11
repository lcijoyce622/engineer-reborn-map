import { describe, expect, test } from "vitest";
import { free, parseCashOption, parseMoney, toHalfWidthDigits } from "../../crawler/money";

describe("UNIT-01 金額整理", () => {
  test.each([
    ["80 萬", 800000, 800000],
    ["80～120 萬", 800000, 1200000],
    ["80-120萬", 800000, 1200000],
    ["35 萬起", 350000, null],
    ["最高 120 萬", null, 1200000],
    ["8,000 元", 8000, 8000],
    ["NT$800,000", 800000, 800000],
    ["1.5 萬", 15000, 15000],
  ])("「%s」→ min %s、max %s、period once", (raw, min, max) => {
    expect(parseMoney(raw, "once")).toEqual({ raw, min, max, period: "once" });
  });

  test("「每月 3,000 元」→ period monthly", () => {
    expect(parseMoney("每月 3,000 元", "once")).toEqual({ raw: "每月 3,000 元", min: 3000, max: 3000, period: "monthly" });
  });

  test.each(["洽詢", "另議"])("「%s」→ min、max 都 null,原文保留", (raw) => {
    expect(parseMoney(raw, "once")).toEqual({ raw, min: null, max: null, period: "once" });
  });

  test.each([
    ["50萬元～80萬元", 500000, 800000],
    ["30萬元", 300000, 300000],
    ["30000～5萬", 30000, 50000],
    ["80～120萬元", 800000, 1200000],
  ])("「%s」→ min %s、max %s(每個數字都寫萬元、前面的數字比後面大時不套萬)", (raw, min, max) => {
    expect(parseMoney(raw, "once")).toEqual({ raw, min, max, period: "once" });
  });

  test("free:寫「免」的金額記成 0 元", () => {
    expect(free("免加盟金", "once")).toEqual({ raw: "免加盟金", min: 0, max: 0, period: "once" });
  });

  test("toHalfWidthDigits:全形數字換半形,其他字不動", () => {
    expect(toHalfWidthDigits("八德一路６８巷６８號")).toBe("八德一路68巷68號");
  });

  test("parseCashOption:「現金 X 萬或不動產」取現金的金額,原文照留;看得懂的照 parseMoney", () => {
    expect(parseCashOption("現金60萬元或以價值150萬元不動產設定抵押", "once")).toEqual({
      raw: "現金60萬元或以價值150萬元不動產設定抵押",
      min: 600000,
      max: 600000,
      period: "once",
    });
    expect(parseCashOption("新台幣40萬元整", "once")).toEqual(parseMoney("新台幣40萬元整", "once"));
    expect(parseCashOption("洽詢", "once")).toEqual({ raw: "洽詢", min: null, max: null, period: "once" });
  });
});
