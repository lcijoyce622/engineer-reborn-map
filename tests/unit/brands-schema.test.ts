import { expect, test } from "vitest";
import sample from "../../data/fixtures/brands.sample.json";
import { INDUSTRY_IDS, MONEY_TIER_IDS } from "../../lib/brands/constants";
import { moneyTierOf } from "../../lib/brands/derive";
import { parseBrandsFile } from "../../lib/brands/schema";
import type { Brand } from "../../lib/brands/types";
import { TEST_FEE_SOURCE, makeBrand, makeFile } from "./brand-builder";

/** 解析一筆品牌;回 ok 或失敗訊息 */
function parseOne(brand: unknown) {
  return parseBrandsFile(makeFile([brand]));
}

/** 斷言失敗(code 是 INVALID_BRANDS_FILE),回傳訊息 */
function failMessage(result: ReturnType<typeof parseBrandsFile>): string {
  expect(result.status).toBe("error");
  if (result.status !== "error") throw new Error("預期失敗");
  expect(result.error.code).toBe("INVALID_BRANDS_FILE");
  return result.error.message;
}

const money = (min: unknown, max: unknown = null) => ({ raw: "x", min, max, period: "once", source: TEST_FEE_SOURCE });

test("STATE-01 新舊狀態只收 fresh 和 stale", () => {
  const stale: Brand["freshness"] = { status: "stale", since: "2026-11-20T02:00:00Z", reason: "HTTP_BLOCKED" };
  expect(parseOne(makeBrand({ id: "a", freshness: { status: "fresh" } })).status).toBe("ok");
  expect(parseOne(makeBrand({ id: "b", freshness: stale })).status).toBe("ok");
  const unknownMsg = failMessage(parseOne({ ...makeBrand({ id: "c" }), freshness: { status: "unknown" } }));
  expect(unknownMsg).toContain("freshness");
  const noReasonMsg = failMessage(
    parseOne({ ...makeBrand({ id: "d" }), freshness: { status: "stale", since: "2026-11-20T02:00:00Z" } }),
  );
  expect(noReasonMsg).toContain("freshness");
});

test("ACT-09 範例檔合格而且涵蓋極端值", () => {
  const result = parseBrandsFile(sample);
  expect(result.status).toBe("ok");
  if (result.status !== "ok") return;
  const brands = result.value.brands;

  for (const industry of INDUSTRY_IDS) {
    expect(brands.some((b) => b.industry === industry)).toBe(true);
  }
  for (const status of ["listed", "contact", "imageOnly", "notMentioned"]) {
    expect(brands.some((b) => b.feeNote.status === status)).toBe(true);
  }
  for (const tier of MONEY_TIER_IDS) {
    expect(brands.some((b) => moneyTierOf(b) === tier)).toBe(true);
  }
  expect(brands.some((b) => [...b.name].length >= 30)).toBe(true);
  expect(
    brands.some((b) => {
      const entries = Object.values(b.fees);
      return entries.length > 0 && entries.every((m) => m.min === null && m.max === null);
    }),
  ).toBe(true);
  expect(
    brands.some((b) => b.fees.totalInvestment?.min != null && b.fees.totalInvestment.max === null),
  ).toBe(true);
  expect(brands.some((b) => b.storeCount.direct === null && b.storeCount.franchise === null)).toBe(true);
  expect(brands.some((b) => b.freshness.status === "stale")).toBe(true);
  expect(brands.some((b) => b.name.includes("珍奶"))).toBe(true);

  const urls: string[] = [];
  for (const b of brands) {
    urls.push(b.franchiseUrl, b.source.url);
    if (b.contacts.line) urls.push(b.contacts.line);
    if (b.contacts.formUrl) urls.push(b.contacts.formUrl);
    for (const br of b.briefings) if (br.url) urls.push(br.url);
  }
  for (const u of urls) {
    expect(new URL(u).hostname.endsWith("example.com")).toBe(true);
  }
});

test("ERR-01 連結是 javascript: 或不是 https", () => {
  const bad = "javascript:alert(1)";
  const first = failMessage(parseOne({ ...makeBrand({ id: "bad-link" }), franchiseUrl: bad }));
  expect(first).toContain("bad-link");
  expect(first).toContain("franchiseUrl");
  expect(first).toContain("只收 https");

  expect(failMessage(parseOne({ ...makeBrand({ id: "a" }), franchiseUrl: "http://a.example.com" }))).toContain(
    "franchiseUrl",
  );
  const form = makeBrand({ id: "b" });
  expect(
    failMessage(parseOne({ ...form, contacts: { ...form.contacts, formUrl: bad } })),
  ).toContain("contacts.formUrl");
  const src = makeBrand({ id: "c" });
  expect(
    failMessage(parseOne({ ...src, source: { ...src.source, url: "ftp://a.example.com" } })),
  ).toContain("source.url");
});

test("ERR-02 少了必填欄位", () => {
  const noName: Record<string, unknown> = { ...makeBrand({ id: "no-name" }) };
  delete noName.name;
  const m1 = failMessage(parseOne(noName));
  expect(m1).toContain("no-name");
  expect(m1).toContain("name");

  const noSource: Record<string, unknown> = { ...makeBrand({ id: "no-source" }) };
  delete noSource.source;
  const m2 = failMessage(parseOne(noSource));
  expect(m2).toContain("no-source");
  expect(m2).toContain("source");
});

test("ERR-03 品牌 id 格式", () => {
  for (const id of ["Pearl-Lab", "pearl_lab", "珍奶", ""]) {
    expect(failMessage(parseOne(makeBrand({ id })))).toContain("id");
  }
  expect(parseOne(makeBrand({ id: "pearl-lab-2" })).status).toBe("ok");
});

test("ERR-04 品牌 id 重複", () => {
  const message = failMessage(parseBrandsFile(makeFile([makeBrand({ id: "dup" }), makeBrand({ id: "dup" })])));
  expect(message).toContain("brands[1]");
  expect(message).toContain("dup");
  expect(message).toContain("重複");
});

test("ERR-05 金額最小值大於最大值", () => {
  const m1 = failMessage(
    parseOne({ ...makeBrand({ id: "min-gt-max" }), fees: { totalInvestment: money(1200000, 800000) } }),
  );
  expect(m1).toContain("fees.totalInvestment.max");
  const m2 = failMessage(parseOne({ ...makeBrand({ id: "ping" }), areaPing: { min: 20, max: 10 } }));
  expect(m2).toContain("areaPing.max");
});

test("ERR-06 金額不是非負整數", () => {
  for (const min of [-1, 1.5, "80萬"]) {
    expect(
      failMessage(parseOne({ ...makeBrand({ id: "a" }), fees: { franchiseFee: money(min) } })),
    ).toContain("fees.franchiseFee.min");
  }
  expect(
    failMessage(parseOne({ ...makeBrand({ id: "b" }), storeCount: { direct: -3, franchise: null } })),
  ).toContain("storeCount.direct");
});

test("ERR-07 不認得的欄位", () => {
  expect(failMessage(parseOne({ ...makeBrand({ id: "a" }), ownerName: "王小明" }))).toContain("ownerName");
  const b = makeBrand({ id: "b" });
  expect(failMessage(parseOne({ ...b, contacts: { ...b.contacts, mobile: "0912345678" } }))).toContain("mobile");
});

test("ERR-08 統一編號 8 碼數字", () => {
  for (const taxId of ["1234567", "1234567A"]) {
    const b = makeBrand({ id: "a" });
    expect(failMessage(parseOne({ ...b, company: { ...b.company, taxId } }))).toContain("company.taxId");
  }
  for (const taxId of ["12345678", null]) {
    const b = makeBrand({ id: "b" });
    expect(parseOne({ ...b, company: { ...b.company, taxId } }).status).toBe("ok");
  }
});

test("ERR-09 沒有地點", () => {
  expect(failMessage(parseOne(makeBrand({ id: "a", locations: [] })))).toContain("locations");
});

test("ERR-10 日期不是 ISO", () => {
  const a = makeBrand({ id: "a" });
  expect(
    failMessage(parseOne({ ...a, source: { ...a.source, fetchedAt: "2026/12/09" } })),
  ).toContain("source.fetchedAt");
  expect(
    failMessage(parseOne({ ...makeBrand({ id: "b" }), briefings: [{ date: "12/20", place: "臺北", url: null }] })),
  ).toContain("briefings[0].date");
  for (const date of ["2027-01-15", "2027-01-15T14:00:00+08:00"]) {
    expect(
      parseOne({ ...makeBrand({ id: "c" }), briefings: [{ date, place: "臺北", url: null }] }).status,
    ).toBe("ok");
  }
});

test("ERR-11 產業不在 18 種裡", () => {
  expect(failMessage(parseOne({ ...makeBrand({ id: "a" }), industry: "bubbleTea" }))).toContain("industry");
});

test("ERR-12 整份檔的外層格式", () => {
  const file = makeFile([]);
  expect(failMessage(parseBrandsFile({ ...file, schemaVersion: 1 }))).toContain("schemaVersion");
  expect(failMessage(parseBrandsFile({ ...file, brands: {} }))).toContain("brands");
  expect(parseBrandsFile(null).status).toBe("error");
});

test("UNIT-11 費用來源:每筆金額都要有來源,網址只收 https", () => {
  const { source, ...noSource } = money(300000);
  expect(source.name).toBe("官網");
  expect(failMessage(parseOne({ ...makeBrand({ id: "a" }), fees: { franchiseFee: noSource } }))).toContain("source");
  const httpSource = { ...TEST_FEE_SOURCE, url: "http://example.com/franchise" };
  expect(
    failMessage(parseOne({ ...makeBrand({ id: "b" }), fees: { franchiseFee: { ...money(300000), source: httpSource } } })),
  ).toContain("source");
  const badKind = { ...TEST_FEE_SOURCE, kind: "blog" };
  expect(
    failMessage(parseOne({ ...makeBrand({ id: "c" }), fees: { franchiseFee: { ...money(300000), source: badKind } } })),
  ).toContain("source");
  expect(parseOne(makeBrand({ id: "d", fees: { franchiseFee: money(300000) } as Brand["fees"] })).status).toBe("ok");
});

test("UNIT-11 費用說明:四種狀態,要洽詢的一定要有官網原文", () => {
  const url = "https://a.example.com/qa";
  for (const status of ["listed", "contact", "imageOnly", "notMentioned"] as const) {
    const text = status === "contact" ? "詳細費用於說明會說明" : null;
    expect(parseOne(makeBrand({ id: `ok-${status.toLowerCase()}`, feeNote: { status, text, url } })).status).toBe("ok");
  }
  expect(failMessage(parseOne({ ...makeBrand({ id: "a" }), feeNote: { status: "contact", text: null, url } }))).toContain(
    "feeNote",
  );
  expect(failMessage(parseOne({ ...makeBrand({ id: "b" }), feeNote: { status: "unknown", text: null, url } }))).toContain(
    "feeNote",
  );
  expect(
    failMessage(parseOne({ ...makeBrand({ id: "c" }), feeNote: { status: "listed", text: null, url: "http://a.example.com" } })),
  ).toContain("feeNote");
  const { feeNote, ...noFeeNote } = makeBrand({ id: "d" });
  expect(feeNote.status).toBe("notMentioned");
  expect(failMessage(parseOne(noFeeNote))).toContain("feeNote");
});
