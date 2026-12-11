import { describe, expect, test, vi } from "vitest";
import { COMPANY_LOOKUP_DELAY_MS, GCIS_COMPANY_API, USER_AGENT } from "../../crawler/config";
import { createCompanyLookup, lookupCompany } from "../../crawler/company";

/** 政府公司登記 API 的假回傳(試做時的欄位結構,含不該讀的負責人) */
const GCIS_ROW = {
  Business_Accounting_NO: "12345678",
  Company_Name: "範例測試股份有限公司",
  Company_Location: "臺北市中山區民權東路3段4號",
  Responsible_Name: "王小明",
  Capital_Stock_Amount: 1000000,
  Company_Status_Desc: "核准設立",
};

type Fetch = typeof fetch;

function jsonFetch(body: unknown, status = 200) {
  return vi.fn<Fetch>(async () => new Response(typeof body === "string" ? body : JSON.stringify(body), { status }));
}

describe("UNIT-07 政府資料:用統編查,只取公司名和地址", () => {
  test("用統編組出的查詢網址正確,並帶 User-Agent", async () => {
    const fetchImpl = jsonFetch([GCIS_ROW]);
    await lookupCompany("12345678", fetchImpl);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [input, init] = fetchImpl.mock.calls[0];
    const url = new URL(String(input));
    expect(`${url.origin}${url.pathname}`).toBe(GCIS_COMPANY_API);
    expect(url.searchParams.get("$format")).toBe("json");
    expect(url.searchParams.get("$filter")).toBe("Business_Accounting_NO eq 12345678");
    expect(url.searchParams.get("$skip")).toBe("0");
    expect(url.searchParams.get("$top")).toBe("1");
    expect(new Headers(init?.headers).get("user-agent")).toBe(USER_AGENT);
  });

  test("回傳只有 name 和 address", async () => {
    const info = await lookupCompany("12345678", jsonFetch([GCIS_ROW]));
    expect(info).toEqual({ name: "範例測試股份有限公司", address: "臺北市中山區民權東路3段4號" });
  });

  test("統編是 null 不呼叫 API", async () => {
    const fetchImpl = jsonFetch([GCIS_ROW]);
    expect(await lookupCompany(null, fetchImpl)).toBeNull();
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});

describe("ACT-07 不讀負責人", () => {
  test("回傳物件的 JSON 字串不含負責人姓名", async () => {
    const info = await lookupCompany("12345678", jsonFetch([GCIS_ROW]));
    expect(JSON.stringify(info)).not.toContain("王小明");
  });
});

describe("ERR-10 查不到或 API 失敗回 null", () => {
  test("空陣列 → null", async () => {
    expect(await lookupCompany("12345678", jsonFetch([]))).toBeNull();
  });

  test("API 丟錯 → null", async () => {
    const fetchImpl = vi.fn<Fetch>(async () => {
      throw new TypeError("fetch failed");
    });
    expect(await lookupCompany("12345678", fetchImpl)).toBeNull();
  });

  test("非 200、不是 JSON → null", async () => {
    expect(await lookupCompany("12345678", jsonFetch([GCIS_ROW], 500))).toBeNull();
    expect(await lookupCompany("12345678", jsonFetch("<html>not json</html>"))).toBeNull();
  });
});

describe("ACT-04 政府資料兩次查詢之間等 COMPANY_LOOKUP_DELAY_MS", () => {
  test("第一次不等;第二次距離上次不到間隔就等差額", async () => {
    let clock = 1_000;
    const sleep = vi.fn<(ms: number) => Promise<void>>(async (ms) => {
      clock += ms;
    });
    const fetchImpl = vi.fn<typeof fetch>(async () => new Response("[]"));
    const lookup = createCompanyLookup({ fetchImpl, sleep, now: () => clock });
    await lookup("12345678");
    expect(sleep).not.toHaveBeenCalled();
    clock += 500;
    await lookup("87654321");
    expect(sleep).toHaveBeenCalledWith(COMPANY_LOOKUP_DELAY_MS - 500);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });
});
