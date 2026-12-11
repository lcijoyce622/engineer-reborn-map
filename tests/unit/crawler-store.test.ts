import { randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";
import { readGeocodeCache, readPrevious, writeBrandsFile, writeGeocodeCache } from "../../crawler/store";
import { buildSummary, formatSummary } from "../../crawler/summary";
import { makeBrand, makeFile } from "./brand-builder";

const tmpPath = () => join(tmpdir(), `t006-${randomUUID()}.json`);
const NOT_JSON = fileURLToPath(new URL("../fixtures/brands/not-json.json", import.meta.url));
const V1_FILE = fileURLToPath(new URL("../fixtures/brands/v1.json", import.meta.url));
const FIRST_RUN_WARNING = "上次的資料檔讀不到,當成第一次跑";

describe("STATE-06 整份驗證不過 → 不寫檔", () => {
  test("第二次傳壞檔回 error、訊息指出哪個品牌哪個欄位,檔案內容還是第一次寫的", () => {
    const path = tmpPath();
    const good = makeFile([makeBrand({ id: "a" })]);
    expect(writeBrandsFile(good, path).status).toBe("ok");

    const bad = makeFile([makeBrand({ id: "a", franchiseUrl: "http://www.brand.com.tw/" })]);
    const result = writeBrandsFile(bad, path);
    expect(result.status).toBe("error");
    expect(result.status === "error" && result.error.message).toContain("brands[0](id: a).franchiseUrl");

    const back = readPrevious(path);
    expect(back.warning).toBeNull();
    expect(back.file).toEqual(good);
  });
});

describe("ERR-12 上次的資料檔壞掉或不見 → 當第一次跑", () => {
  test.each([
    ["不是 JSON", NOT_JSON],
    ["檔案不存在", tmpPath()],
  ])("%s:回空品牌清單,摘要有提醒", (_name, path) => {
    const { file, warning } = readPrevious(path);
    expect(file.brands).toEqual([]);
    expect(warning).toContain(FIRST_RUN_WARNING);

    const summary = buildSummary({ previous: file, next: file, outcomes: [] });
    const text = formatSummary(summary, {
      written: true,
      geocode: { queried: 0, cached: 0 },
      warnings: warning ? [warning] : [],
    });
    expect(text).toContain(FIRST_RUN_WARNING);
  });
});

describe("座標快取讀寫", () => {
  test("寫進去再讀回來一樣;檔案不存在回空物件", () => {
    const path = tmpPath();
    expect(readGeocodeCache(path)).toEqual({});
    const cache = { "臺北市中山區民權東路3段4號": { lat: 25.06, lng: 121.54, at: "2026-12-10T08:00:00.000Z" } };
    writeGeocodeCache(cache, path);
    expect(readGeocodeCache(path)).toEqual(cache);
  });
});

describe("UNIT-14 舊版(版本 1)資料檔讀進來換算成版本 2", () => {
  test("費用補上來源(官網、加盟頁、品牌的抓取時間);費用說明照規則算,名單標記也用上", () => {
    const { file, warning } = readPrevious(V1_FILE, new Map([["image-only", "imageOnly"]]));
    expect(warning).toBeNull();
    expect(file.schemaVersion).toBe(2);
    const [withFee, imageOnly] = file.brands;
    expect(withFee.fees.franchiseFee).toEqual({
      raw: "加盟金 30 萬",
      min: 300000,
      max: 300000,
      period: "once",
      source: { kind: "official", name: "官網", url: "https://with-fee.example.com/join", fetchedAt: "2026-12-09T00:00:00Z" },
    });
    expect(withFee.feeNote).toEqual({ status: "listed", text: null, url: "https://with-fee.example.com/join" });
    expect(imageOnly.feeNote).toEqual({ status: "imageOnly", text: null, url: "https://image-only.example.com/join" });
  });

  test("沒給名單標記、又沒有費用 → notMentioned", () => {
    const { file } = readPrevious(V1_FILE);
    expect(file.brands[1].feeNote.status).toBe("notMentioned");
  });
});

