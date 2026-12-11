/** 跑爬蟲:每個品牌的流程、全空算失敗、手動座標、政府資料、連結檢查、跟合併規則接起來(plan T-006 STATE-01～03、ACT-05、ACT-07、ERR-03、ERR-05、ERR-10、ERR-11)。 */
import { describe, expect, it } from "vitest";
import { mergeWithPrevious } from "@/crawler/merge";
import { crawlBrand, runCrawl } from "@/crawler/run";
import type { BrandSource } from "@/crawler/sourceSchema";
import type { AdapterOutput, BrandAdapter, FeeAdapter } from "@/crawler/types";
import type { Brand, BrandsFile } from "@/lib/brands/types";
import { makeBrand, makeFile, makeMoney } from "./brand-builder";
import { FAKE_NOW, fakeDeps } from "./crawler-helpers";

const EMPTY: AdapterOutput = {
  fees: {},
  storeCount: { direct: null, franchise: null },
  areaPing: null,
  briefings: [],
  contacts: { phone: null, line: null, email: null, formUrl: null },
  hqAddress: null,
  companyName: null,
};

/** 有地址和公司名、表單連結在官網的解析結果 */
const GOOD: AdapterOutput = {
  ...EMPTY,
  fees: { franchiseFee: { raw: "30 萬", min: 300_000, max: 300_000, period: "once" } },
  contacts: { phone: "02-2345-6789", line: null, email: null, formUrl: "/join/form" },
  hqAddress: "臺北市中山區中山北路2段61號7樓",
  companyName: "好吃股份有限公司",
};

const ok = (output: AdapterOutput): BrandAdapter => () => ({ status: "ok", value: output });
const broken: BrandAdapter = () => ({ status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟金" } });

function source(id: string, adapter: BrandAdapter, extra: Partial<BrandSource> = {}): BrandSource {
  return {
    id,
    name: `品牌 ${id}`,
    industry: "drink",
    franchiseUrl: `https://www.${id}.com.tw/join`,
    taxId: null,
    hqOverride: null,
    adapter,
    feePages: [],
    feeHint: null,
    ...extra,
  };
}

describe("crawlBrand", () => {
  it("成功時組出 fresh 品牌,相對連結補成官網網址", async () => {
    const { deps } = fakeDeps();
    const outcome = await crawlBrand(source("a", ok(GOOD)), deps);
    expect(outcome.status).toBe("done");
    if (outcome.status !== "done") return;
    expect(outcome.brand.contacts.formUrl).toBe("https://www.a.com.tw/join/form");
    expect(outcome.brand.locations[0]).toEqual({
      kind: "hq",
      address: "臺北市中山區中山北路2段61號7樓",
      city: "臺北市",
      lat: 25.0478,
      lng: 121.517,
    });
    expect(outcome.brand.source).toEqual({ url: "https://www.a.com.tw/join", fetchedAt: FAKE_NOW.toISOString() });
    expect(outcome.brand.freshness).toEqual({ status: "fresh" });
  });

  it("STATE-03 抓得到但解析出來全空 → PARSE_FAILED", async () => {
    const { deps } = fakeDeps();
    const outcome = await crawlBrand(source("a", ok(EMPTY)), deps);
    expect(outcome.status === "failed" && outcome.code).toBe("PARSE_FAILED");
  });

  it("解析規則丟錯 → PARSE_FAILED,不會讓整次中斷", async () => {
    const { deps } = fakeDeps();
    const throws: BrandAdapter = () => {
      throw new Error("壞掉");
    };
    const outcome = await crawlBrand(source("a", throws), deps);
    expect(outcome.status === "failed" && outcome.code).toBe("PARSE_FAILED");
  });

  it("ACT-05 有手動座標就用它,不呼叫轉座標", async () => {
    const { deps, calls } = fakeDeps();
    const hqOverride = { address: "臺中市北區南京東路2段17號", lat: 24.1521, lng: 120.6977 };
    const outcome = await crawlBrand(source("a", ok(GOOD), { hqOverride }), deps);
    expect(calls.geocode.length).toBe(0);
    expect(outcome.status === "done" && outcome.brand.locations[0]).toEqual({ kind: "hq", city: "臺中市", ...hqOverride });
  });

  it("ACT-07 有統編時用政府資料的公司名和地址", async () => {
    const { deps, calls } = fakeDeps({
      lookupCompany: async () => ({ name: "政府登記股份有限公司", address: "新北市林口區東明一街101號(1樓)" }),
    });
    const outcome = await crawlBrand(source("a", ok(GOOD), { taxId: "16485796" }), deps);
    expect(calls.lookupCompany).toEqual(["16485796"]);
    expect(outcome.status === "done" && outcome.brand.company).toEqual({ name: "政府登記股份有限公司", taxId: "16485796" });
    expect(calls.geocode).toEqual(["新北市林口區東明一街101號(1樓)"]);
  });

  it("ERR-10 政府資料查不到 → 不算失敗,用官網的公司名和地址", async () => {
    const { deps } = fakeDeps({ lookupCompany: async () => null });
    const outcome = await crawlBrand(source("a", ok(GOOD), { taxId: "16485796" }), deps);
    expect(outcome.status).toBe("done");
    expect(outcome.status === "done" && outcome.brand.company).toEqual({ name: "好吃股份有限公司", taxId: "16485796" });
  });

  it("ERR-11 地址轉不出座標 → GEOCODE_FAILED;沒有公司名 → INVALID_RECORD", async () => {
    const { deps } = fakeDeps({
      geocode: async () => ({ status: "error", error: { code: "GEOCODE_FAILED", message: "查不到" } }),
    });
    const noPoint = await crawlBrand(source("a", ok(GOOD)), deps);
    expect(noPoint.status === "failed" && noPoint.code).toBe("GEOCODE_FAILED");

    const { deps: deps2 } = fakeDeps();
    const noName = await crawlBrand(source("b", ok({ ...GOOD, companyName: null })), deps2);
    expect(noName.status === "failed" && noName.code).toBe("INVALID_RECORD");
  });

  it("ERR-05 表單連結在別的網域 → 欄位留空、記進被丟掉的連結", async () => {
    const { deps } = fakeDeps();
    const output = { ...GOOD, contacts: { ...GOOD.contacts, formUrl: "https://evil.example.com/form" } };
    const outcome = await crawlBrand(source("a", ok(output)), deps);
    expect(outcome.status === "done" && outcome.brand.contacts.formUrl).toBeNull();
    expect(outcome.droppedLinks).toContain("https://evil.example.com/form");
  });
});

describe("runCrawl + mergeWithPrevious", () => {
  const previous = makeFile([makeBrand({ id: "a" }), makeBrand({ id: "b" }), makeBrand({ id: "c" })]) as BrandsFile;

  it("STATE-01 b 解析失敗 → b 保留上次標過時,a、c 照常更新", async () => {
    const { deps } = fakeDeps();
    const sources = [source("a", ok(GOOD)), source("b", broken), source("c", ok(GOOD))];
    const outcomes = await runCrawl({ sources, only: null, deps });
    const next = mergeWithPrevious({ sources, previous, outcomes, only: null, now: () => FAKE_NOW });
    const [a, b, c] = next.brands;
    expect({ ...b, freshness: null }).toEqual({ ...previous.brands[1], freshness: null });
    expect(b.freshness).toEqual({ status: "stale", since: FAKE_NOW.toISOString(), reason: "PARSE_FAILED" });
    expect(a.source.fetchedAt).toBe(FAKE_NOW.toISOString());
    expect(c.source.fetchedAt).toBe(FAKE_NOW.toISOString());
  });

  it("STATE-02 全部都抓不到(斷網)→ 3 個都保留、都過時", async () => {
    const { deps } = fakeDeps({
      fetchPage: async () => ({ status: "error", error: { code: "HTTP_FAILED", message: "fetch failed" } }),
    });
    const sources = [source("a", ok(GOOD)), source("b", ok(GOOD)), source("c", ok(GOOD))];
    const outcomes = await runCrawl({ sources, only: null, deps });
    const next = mergeWithPrevious({ sources, previous, outcomes, only: null, now: () => FAKE_NOW });
    expect(next.brands.length).toBe(3);
    expect(next.brands.every((brand) => brand.freshness.status === "stale")).toBe(true);
    expect(next.brands.every((brand) => brand.freshness.status === "stale" && brand.freshness.reason === "HTTP_FAILED")).toBe(true);
  });

  it("ERR-03 轉址到別的網域:上次有 → 過時;上次沒有 → 不放", async () => {
    const { deps } = fakeDeps({
      fetchPage: async () => ({ status: "error", error: { code: "REDIRECTED_OFFSITE", message: "轉到別的網域" } }),
    });
    const sources = [source("a", ok(GOOD)), source("new", ok(GOOD))];
    const outcomes = await runCrawl({ sources, only: null, deps });
    const next = mergeWithPrevious({ sources, previous, outcomes, only: null, now: () => FAKE_NOW });
    expect(next.brands.find((brand) => brand.id === "a")?.freshness).toEqual({
      status: "stale",
      since: FAKE_NOW.toISOString(),
      reason: "REDIRECTED_OFFSITE",
    });
    expect(next.brands.map((brand) => brand.id)).not.toContain("new");
  });

  it("ACT-02 --only 只碰指定品牌,其他品牌完全不變", async () => {
    const { deps, calls } = fakeDeps();
    const sources = [source("a", ok(GOOD)), source("b", ok(GOOD)), source("c", ok(GOOD))];
    const outcomes = await runCrawl({ sources, only: "b", deps });
    expect(calls.fetchPage).toEqual(["https://www.b.com.tw/join"]);
    const next = mergeWithPrevious({ sources, previous, outcomes, only: "b", now: () => FAKE_NOW });
    expect(next.brands[0]).toEqual(previous.brands[0]);
    expect(next.brands[2]).toEqual(previous.brands[2]);
    expect(next.brands[1].source.fetchedAt).toBe(FAKE_NOW.toISOString());
  });
});

describe("費用頁(擴充二)", () => {
  const FEE_URL = "https://www.a.com.tw/fees";
  const feeOk: FeeAdapter = () => ({
    status: "ok",
    value: { fees: { deposit: { raw: "履約擔保 60 萬", min: 600_000, max: 600_000, period: "once" } }, feeNoteText: null },
  });
  const feeContact: FeeAdapter = () => ({ status: "ok", value: { fees: {}, feeNoteText: "資金等資訊於加盟說明會講解" } });
  const noFees: AdapterOutput = { ...GOOD, fees: {} };

  it("STATE-07 費用頁成功 → 費用來自費用頁,來源是官網和那一頁;加盟頁的費用照留", async () => {
    const { deps, calls } = fakeDeps();
    const outcome = await crawlBrand(source("a", ok(GOOD), { feePages: [{ url: FEE_URL, adapter: feeOk }] }), deps);
    expect(calls.fetchPage).toEqual(["https://www.a.com.tw/join", FEE_URL]);
    expect(outcome.status).toBe("done");
    if (outcome.status !== "done") return;
    const at = FAKE_NOW.toISOString();
    expect(outcome.brand.fees.deposit?.source).toEqual({ kind: "official", name: "官網", url: FEE_URL, fetchedAt: at });
    expect(outcome.brand.fees.franchiseFee?.source.url).toBe("https://www.a.com.tw/join");
    expect(outcome.brand.feeNote).toEqual({ status: "listed", text: null, url: "https://www.a.com.tw/join" });
    expect(outcome.feePageFailures).toEqual([]);
  });

  it("費用頁寫明要洽詢 → contact,附原文和那一頁", async () => {
    const { deps } = fakeDeps();
    const outcome = await crawlBrand(source("a", ok(noFees), { feePages: [{ url: FEE_URL, adapter: feeContact }] }), deps);
    expect(outcome.status === "done" && outcome.brand.feeNote).toEqual({
      status: "contact",
      text: "資金等資訊於加盟說明會講解",
      url: FEE_URL,
    });
  });

  it("加盟頁只有洽詢原文、沒有其他欄位 → 不算全空", async () => {
    const { deps } = fakeDeps();
    const onlyNote: AdapterOutput = { ...EMPTY, feeNoteText: "加盟方案、費用以品牌正式回覆為準", hqAddress: GOOD.hqAddress, companyName: GOOD.companyName };
    const outcome = await crawlBrand(source("a", ok(onlyNote)), deps);
    expect(outcome.status === "done" && outcome.brand.feeNote.status).toBe("contact");
  });

  it("STATE-08 費用頁抓失敗 → 那頁負責的費用和說明沿用上次,品牌照常 done,記下失敗", async () => {
    const previous: Brand = makeBrand({
      id: "a",
      fees: { deposit: { ...makeMoney(600_000), raw: "履約擔保 60 萬", source: { kind: "official", name: "官網", url: FEE_URL, fetchedAt: "2026-12-01T00:00:00Z" } } },
      feeNote: { status: "listed", text: null, url: FEE_URL },
    });
    const { deps } = fakeDeps({
      fetchPage: async (url) =>
        url === FEE_URL
          ? { status: "error", error: { code: "HTTP_FAILED", message: "500" } }
          : { status: "ok", value: { html: "", finalUrl: url } },
    });
    const outcome = await crawlBrand(source("a", ok(noFees), { feePages: [{ url: FEE_URL, adapter: feeOk }] }), deps, previous);
    expect(outcome.status).toBe("done");
    if (outcome.status !== "done") return;
    expect(outcome.brand.fees.deposit).toEqual(previous.fees.deposit);
    expect(outcome.brand.feeNote).toEqual(previous.feeNote);
    expect(outcome.feePageFailures).toEqual([{ url: FEE_URL, code: "HTTP_FAILED", message: "500" }]);
  });

  it("ERR-19 費用頁解析失敗、上次也沒有資料 → 品牌照常 done,說明照規則算(沒標記 → 待確認)", async () => {
    const broke: FeeAdapter = () => ({ status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟金" } });
    const { deps } = fakeDeps();
    const outcome = await crawlBrand(source("a", ok(noFees), { feePages: [{ url: FEE_URL, adapter: broke }] }), deps);
    expect(outcome.status).toBe("done");
    if (outcome.status !== "done") return;
    expect(outcome.brand.feeNote.status).toBe("notMentioned");
    expect(outcome.feeNoteUnconfirmed).toBe(true);
    expect(outcome.feePageFailures).toEqual([{ url: FEE_URL, code: "PARSE_FAILED", message: "找不到加盟金" }]);
  });

  it("名單標 imageOnly、沒抓到費用 → imageOnly,不算待確認", async () => {
    const { deps } = fakeDeps();
    const outcome = await crawlBrand(source("a", ok(noFees), { feeHint: "imageOnly" }), deps);
    expect(outcome.status === "done" && outcome.brand.feeNote.status).toBe("imageOnly");
    expect(outcome.status === "done" && outcome.feeNoteUnconfirmed).toBe(false);
  });

  it("runCrawl 把上次的品牌交給 crawlBrand", async () => {
    const previous = makeBrand({ id: "a", feeNote: { status: "contact", text: "請洽加盟專線", url: "https://www.a.com.tw/join" } });
    const { deps } = fakeDeps();
    const [outcome] = await runCrawl({ sources: [source("a", ok(noFees))], only: null, deps, previous: makeFile([previous]) as BrandsFile });
    expect(outcome.status === "done" && outcome.brand.feeNote).toEqual(previous.feeNote);
  });
});
