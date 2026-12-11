import { describe, expect, test, vi } from "vitest";
import { GEOCODE_DELAY_MS, NOMINATIM_SEARCH } from "../../crawler/config";
import { createGeocoder, normalizeAddress } from "../../crawler/geocode";

type Fetch = typeof fetch;
type Cache = Record<string, { lat: number; lng: number; at: string }>;

/** 假的 Nominatim:依序回傳每次的結果列(空陣列 = 查不到) */
function nominatim(...replies: Array<Array<{ lat: string; lon: string }>>) {
  const queue = [...replies];
  return vi.fn<Fetch>(async () => new Response(JSON.stringify(queue.shift() ?? [])));
}

describe("UNIT-08 地址正規化", () => {
  test("臺中市北區錦村里南京東路2段17號1樓", () => {
    expect(normalizeAddress("臺中市北區錦村里南京東路2段17號1樓")).toEqual({
      city: "臺中市",
      district: "北區",
      road: "南京東路二段",
      street: "17 南京東路二段",
    });
  });

  test("台北市中山區民權東路3段4號地下一層之1:台寫成臺", () => {
    expect(normalizeAddress("台北市中山區民權東路3段4號地下一層之1")).toEqual({
      city: "臺北市",
      district: "中山區",
      road: "民權東路三段",
      street: "4 民權東路三段",
    });
  });

  test("新北市林口區東明一街101號(1樓):去掉括號", () => {
    expect(normalizeAddress("新北市林口區東明一街101號(1樓)")).toEqual({
      city: "新北市",
      district: "林口區",
      road: "東明一街",
      street: "101 東明一街",
    });
  });

  test("開頭的郵遞區號、臺灣／台灣會被去掉", () => {
    expect(normalizeAddress("40201臺中市北區南京東路2段17號")?.street).toBe("17 南京東路二段");
    expect(normalizeAddress("台灣臺北市中山區中山北路2段61號")).toEqual({
      city: "臺北市",
      district: "中山區",
      road: "中山北路二段",
      street: "61 中山北路二段",
    });
  });

  test("沒有門牌只回路名", () => {
    const result = normalizeAddress("臺北市中山區中山北路2段");
    expect(result?.street).toBeNull();
    expect(result?.road).toBe("中山北路二段");
    expect(result?.city).toBe("臺北市");
  });

  test.each([
    ["宜蘭縣五結鄉成興村五濱路1段18號", "五結鄉", "五濱路一段", "18 五濱路一段"],
    ["彰化縣大村鄉黃厝村美港路412號", "大村鄉", "美港路", "412 美港路"],
    ["彰化縣花壇鄉南口村花壇街397號", "花壇鄉", "花壇街", "397 花壇街"],
    ["苗栗縣頭份市東庄里7鄰八德一路６８巷６８號", "頭份市", "八德一路", "68 八德一路"],
  ])("村、里、鄰不算進路名:%s", (address, district, road, street) => {
    expect(normalizeAddress(address)).toMatchObject({ district, road, street });
  });

  test.each([
    ["臺南市新市區中正路22號2樓", "新市區", "中正路", "22 中正路"],
    ["高雄市前鎮區新衙路144號2樓", "前鎮區", "新衙路", "144 新衙路"],
    ["桃園市平鎮區環南路66號", "平鎮區", "環南路", "66 環南路"],
    ["新竹縣竹北市光明六路10號", "竹北市", "光明六路", "10 光明六路"],
  ])("區名第二個字是鎮、市、鄉時不切錯:%s", (address, district, road, street) => {
    expect(normalizeAddress(address)).toMatchObject({ district, road, street });
  });

  test("對不到縣市回 null", () => {
    expect(normalizeAddress("中山北路2段61號")).toBeNull();
    expect(normalizeAddress("not an address")).toBeNull();
  });
});

describe("ACT-06 同一個地址第二次不再呼叫 Nominatim", () => {
  const ADDRESS = "新北市林口區東明一街101號(1樓)";

  test("第一次查並寫進快取,第二次用快取、不呼叫 fetchImpl", async () => {
    const fetchImpl = nominatim([{ lat: "25.0689", lon: "121.3646" }]);
    const cache: Cache = {};
    const geocoder = createGeocoder({ fetchImpl, sleep: async () => {}, cache });

    const first = await geocoder.geocode(ADDRESS);
    expect(first).toEqual({ status: "ok", value: { lat: 25.0689, lng: 121.3646 } });
    expect(fetchImpl.mock.calls.length).toBeGreaterThanOrEqual(1);
    expect(cache[ADDRESS]).toMatchObject({ lat: 25.0689, lng: 121.3646 });
    expect(Number.isNaN(Date.parse(cache[ADDRESS].at))).toBe(false);

    const callsAfterFirst = fetchImpl.mock.calls.length;
    const second = await geocoder.geocode(ADDRESS);
    expect(second).toEqual(first);
    expect(fetchImpl.mock.calls.length).toBe(callsAfterFirst);
    expect(geocoder.stats()).toEqual({ queried: 1, cached: 1 });
  });

  test("先放好的快取也直接用", async () => {
    const fetchImpl = nominatim();
    const cache: Cache = { [ADDRESS]: { lat: 1, lng: 2, at: "2026-12-01T00:00:00.000Z" } };
    const geocoder = createGeocoder({ fetchImpl, sleep: async () => {}, cache });
    expect(await geocoder.geocode(ADDRESS)).toEqual({ status: "ok", value: { lat: 1, lng: 2 } });
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(geocoder.stats()).toEqual({ queried: 0, cached: 1 });
  });

  test("兩次 Nominatim 查詢之間等 GEOCODE_DELAY_MS,第一次不等", async () => {
    const sleep = vi.fn<(ms: number) => Promise<void>>(async () => {});
    const fetchImpl = nominatim([{ lat: "25", lon: "121" }], [{ lat: "24", lon: "120" }]);
    const geocoder = createGeocoder({ fetchImpl, sleep, cache: {} });
    await geocoder.geocode(ADDRESS);
    expect(sleep).not.toHaveBeenCalled();
    await geocoder.geocode("臺北市中山區民權東路3段4號");
    expect(sleep).toHaveBeenCalledTimes(1);
    expect(sleep).toHaveBeenCalledWith(GEOCODE_DELAY_MS);
  });
});

describe("UNIT-08 轉座標的查詢方式", () => {
  const ADDRESS = "臺中市北區錦村里南京東路2段17號1樓";

  test("有門牌和區:分欄查 street、city=區、state=縣市、country,並設逾時", async () => {
    const fetchImpl = nominatim([{ lat: "24.15", lon: "120.68" }]);
    await createGeocoder({ fetchImpl, sleep: async () => {}, cache: {} }).geocode(ADDRESS);
    const url = new URL(String(fetchImpl.mock.calls[0][0]));
    expect(`${url.origin}${url.pathname}`).toBe(NOMINATIM_SEARCH);
    expect(url.searchParams.get("format")).toBe("jsonv2");
    expect(url.searchParams.get("countrycodes")).toBe("tw");
    expect(url.searchParams.get("limit")).toBe("1");
    expect(url.searchParams.get("street")).toBe("17 南京東路二段");
    expect(url.searchParams.get("city")).toBe("北區");
    expect(url.searchParams.get("state")).toBe("臺中市");
    expect(url.searchParams.get("country")).toBe("Taiwan");
    expect(fetchImpl.mock.calls[0][1]?.signal).toBeInstanceOf(AbortSignal);
  });

  test("有門牌沒有區:city=縣市,不帶 state", async () => {
    const fetchImpl = nominatim([{ lat: "25.06", lon: "121.53" }]);
    await createGeocoder({ fetchImpl, sleep: async () => {}, cache: {} }).geocode("臺北市民權東路3段4號");
    const url = new URL(String(fetchImpl.mock.calls[0][0]));
    expect(url.searchParams.get("city")).toBe("臺北市");
    expect(url.searchParams.has("state")).toBe(false);
  });

  test("Nominatim 連不上 → GEOCODE_FAILED,訊息寫連不上,不再退一步查", async () => {
    const fetchImpl = vi.fn<Fetch>(async () => {
      throw new TypeError("fetch failed");
    });
    const result = await createGeocoder({ fetchImpl, sleep: async () => {}, cache: {} }).geocode(ADDRESS);
    expect(result).toEqual({ status: "error", error: { code: "GEOCODE_FAILED", message: "Nominatim 連不上:fetch failed" } });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  test("Nominatim 回 503 → GEOCODE_FAILED,訊息寫狀態碼", async () => {
    const fetchImpl = vi.fn<Fetch>(async () => new Response("busy", { status: 503 }));
    const result = await createGeocoder({ fetchImpl, sleep: async () => {}, cache: {} }).geocode(ADDRESS);
    expect(result).toEqual({ status: "error", error: { code: "GEOCODE_FAILED", message: "Nominatim 回 503" } });
  });

  test("門牌查不到:退一步用 q=路名, 區, 縣市", async () => {
    const fetchImpl = nominatim([], [{ lat: "24.15", lon: "120.68" }]);
    const result = await createGeocoder({ fetchImpl, sleep: async () => {}, cache: {} }).geocode(ADDRESS);
    expect(result.status).toBe("ok");
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    const second = new URL(String(fetchImpl.mock.calls[1][0]));
    expect(second.searchParams.get("q")).toBe("南京東路二段, 北區, 臺中市");
  });

  test("兩次都查不到回 GEOCODE_FAILED,不寫快取;對不到縣市也是,且不呼叫 Nominatim", async () => {
    const cache: Cache = {};
    const fetchImpl = nominatim([], []);
    const geocoder = createGeocoder({ fetchImpl, sleep: async () => {}, cache });
    const failed = await geocoder.geocode(ADDRESS);
    expect(failed.status === "error" && failed.error.code).toBe("GEOCODE_FAILED");
    expect(cache).toEqual({});

    const calls = fetchImpl.mock.calls.length;
    const noCity = await geocoder.geocode("沒有縣市的地址");
    expect(noCity.status === "error" && noCity.error.code).toBe("GEOCODE_FAILED");
    expect(fetchImpl.mock.calls.length).toBe(calls);
  });
});
