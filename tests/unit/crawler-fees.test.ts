import { describe, expect, test } from "vitest";
import { OFFICIAL_FEE_SOURCE_NAME } from "../../crawler/config";
import { computeFeeNote, mergeFees } from "../../crawler/fees";
import type { MoneyValue } from "../../lib/brands/types";

const FRANCHISE_URL = "https://brand.example.com/join";
const FEE_URL = "https://brand.example.com/fees";
const AT = "2026-12-10T08:00:00.000Z";

const amount = (raw: string, min: number | null, max: number | null = min): MoneyValue => ({ raw, min, max, period: "once" });
const officialSource = (url: string) => ({ kind: "official" as const, name: OFFICIAL_FEE_SOURCE_NAME, url, fetchedAt: AT });

describe("UNIT-13 費用合併:有數字的優先,加盟頁在前,每筆帶來源", () => {
  test("加盟頁和費用頁都有加盟金數字 → 用加盟頁的,來源是加盟頁", () => {
    const fees = mergeFees([
      { fees: { franchiseFee: amount("加盟金 30 萬", 300000) }, url: FRANCHISE_URL, fetchedAt: AT },
      { fees: { franchiseFee: amount("加盟金 35 萬", 350000) }, url: FEE_URL, fetchedAt: AT },
    ]);
    expect(fees).toEqual({ franchiseFee: { ...amount("加盟金 30 萬", 300000), source: officialSource(FRANCHISE_URL) } });
  });

  test("加盟頁只有原文「洽詢」、費用頁有數字 → 用費用頁的", () => {
    const fees = mergeFees([
      { fees: { fitout: amount("裝潢 洽詢", null) }, url: FRANCHISE_URL, fetchedAt: AT },
      { fees: { fitout: amount("裝潢 180萬元起", 1800000, null) }, url: FEE_URL, fetchedAt: AT },
    ]);
    expect(fees.fitout).toEqual({ ...amount("裝潢 180萬元起", 1800000, null), source: officialSource(FEE_URL) });
  });

  test("都只有原文 → 用加盟頁的原文", () => {
    const fees = mergeFees([
      { fees: { deposit: amount("保證金 洽詢", null) }, url: FRANCHISE_URL, fetchedAt: AT },
      { fees: { deposit: amount("保證金 另議", null) }, url: FEE_URL, fetchedAt: AT },
    ]);
    expect(fees.deposit?.raw).toBe("保證金 洽詢");
    expect(fees.deposit?.source.url).toBe(FRANCHISE_URL);
  });

  test("不同項目各自來自寫它的那一頁", () => {
    const fees = mergeFees([
      { fees: { franchiseFee: amount("加盟金 30 萬", 300000) }, url: FRANCHISE_URL, fetchedAt: AT },
      { fees: { deposit: amount("履約擔保 60 萬", 600000) }, url: FEE_URL, fetchedAt: AT },
    ]);
    expect(fees.franchiseFee?.source.url).toBe(FRANCHISE_URL);
    expect(fees.deposit?.source.url).toBe(FEE_URL);
    expect(Object.keys(fees).sort()).toEqual(["deposit", "franchiseFee"]);
  });
});

describe("UNIT-13 費用說明:四種狀態", () => {
  const base = { franchiseUrl: FRANCHISE_URL, feeHint: null, noteText: null, previous: null };
  const disclosed = mergeFees([{ fees: { franchiseFee: amount("30 萬", 300000) }, url: FEE_URL, fetchedAt: AT }]);
  const onlyRaw = mergeFees([{ fees: { franchiseFee: amount("洽詢", null) }, url: FRANCHISE_URL, fetchedAt: AT }]);

  test("有任何一項有數字 → listed,網址是寫金額的頁", () => {
    expect(computeFeeNote({ ...base, fees: disclosed })).toEqual({
      note: { status: "listed", text: null, url: FEE_URL },
      unconfirmed: false,
    });
  });

  test("沒有數字、官網寫明要洽詢 → contact,附原文和那一頁", () => {
    const noteText = { text: "詳細費用於加盟說明會說明", url: FEE_URL };
    expect(computeFeeNote({ ...base, fees: onlyRaw, noteText })).toEqual({
      note: { status: "contact", text: "詳細費用於加盟說明會說明", url: FEE_URL },
      unconfirmed: false,
    });
  });

  test("沒有數字、名單標 imageOnly 或 notMentioned → 照標記,網址是加盟頁", () => {
    for (const feeHint of ["imageOnly", "notMentioned"] as const) {
      expect(computeFeeNote({ ...base, fees: {}, feeHint })).toEqual({
        note: { status: feeHint, text: null, url: FRANCHISE_URL },
        unconfirmed: false,
      });
    }
  });

  test("沒有數字、沒有原文、沒有標記、有上次的說明 → 沿用上次", () => {
    const previous = { status: "contact" as const, text: "請洽加盟專線", url: FEE_URL };
    expect(computeFeeNote({ ...base, fees: {}, previous })).toEqual({ note: previous, unconfirmed: false });
  });

  test("上次是程式猜的 notMentioned、名單又沒標記 → 照樣是待確認(不因為有上次就不提醒)", () => {
    const previous = { status: "notMentioned" as const, text: null, url: FRANCHISE_URL };
    expect(computeFeeNote({ ...base, fees: {}, previous })).toEqual({ note: previous, unconfirmed: true });
  });

  test("什麼都沒有 → notMentioned,並標成待確認", () => {
    expect(computeFeeNote({ ...base, fees: {} })).toEqual({
      note: { status: "notMentioned", text: null, url: FRANCHISE_URL },
      unconfirmed: true,
    });
  });
});
