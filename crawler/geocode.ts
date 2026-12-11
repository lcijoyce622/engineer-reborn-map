/** 地址轉座標:先把台灣地址整理成縣市／區／路名／門牌,再用 Nominatim 分欄查詢;查到的存進快取。 */
import { z } from "zod";
import { FETCH_TIMEOUT_MS, GEOCODE_DELAY_MS, NOMINATIM_SEARCH, USER_AGENT } from "./config";
import { toHalfWidthDigits } from "./money";
import type { LatLng } from "./types";
import type { Result } from "@/lib/brands/types";

export const geocodeCacheSchema = z.record(z.string(), z.strictObject({ lat: z.number(), lng: z.number(), at: z.string() }));

export type NormalizedAddress = { city: string; district: string | null; road: string; street: string | null };
export type GeocodeCache = z.infer<typeof geocodeCacheSchema>;

const CHINESE_DIGITS = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
const SEGMENT_NUMBER = "(?:\\d+|[一二三四五六七八九十]+)";
const ADDRESS_PATTERN = new RegExp(
  `^(\\S{2}[市縣])(\\S{1,3}?區|\\S{1,3}?[鄉鎮市])?([^路街道號]{1,5}?(?:里|村(?!里)))?(?:\\d+鄰)?(\\S+?(?:路|街|大道)(?:${SEGMENT_NUMBER}段)?)(?:(?:\\d+巷)?(?:\\d+弄)?(\\d+)號)?`,
);

/** 「南京東路2段」→「南京東路二段」(只換 1～9) */
function segmentToChinese(road: string): string {
  return road.replace(/(?<!\d)(\d)段/, (_, d: string) => `${CHINESE_DIGITS[Number(d)] || d}段`);
}

/** 把地址整理成查詢用的欄位;對不到縣市和路名回 null */
export function normalizeAddress(address: string): NormalizedAddress | null {
  const text = toHalfWidthDigits(address)
    .replace(/\s+/g, "")
    .replace(/^\d+/, "")
    .replace(/^(?:臺灣|台灣)/, "")
    .replace(/台/g, "臺");
  const match = ADDRESS_PATTERN.exec(text);
  if (!match) return null;
  const [, city, district, , rawRoad, houseNumber] = match;
  const road = segmentToChinese(rawRoad);
  return { city, district: district ?? null, road, street: houseNumber ? `${houseNumber} ${road}` : null };
}

type GeocoderOptions = {
  fetchImpl: typeof fetch;
  sleep: (ms: number) => Promise<void>;
  cache: GeocodeCache;
};

/** 產生轉座標器:geocode 查一個地址(先看快取),stats 回這次查了幾筆、用快取幾筆 */
export function createGeocoder({ fetchImpl, sleep, cache }: GeocoderOptions) {
  let queried = 0;
  let cached = 0;
  let requested = false;

  type SearchResult = Result<LatLng | null, "GEOCODE_FAILED">;
  const unreachable = (message: string): SearchResult => ({ status: "error", error: { code: "GEOCODE_FAILED", message } });

  /** 查一次 Nominatim:查到回座標、查不到回 null;連不上或回錯誤狀態碼回 GEOCODE_FAILED(跟「查不到」分開講) */
  async function search(params: Record<string, string>): Promise<SearchResult> {
    // Nominatim 規定每秒最多 1 次:第一次請求之外,每次請求前先等
    if (requested) await sleep(GEOCODE_DELAY_MS);
    requested = true;
    const url = new URL(NOMINATIM_SEARCH);
    url.search = new URLSearchParams({ format: "jsonv2", countrycodes: "tw", limit: "1", ...params }).toString();
    let res: Response;
    try {
      res = await fetchImpl(url, {
        headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });
    } catch (error) {
      return unreachable(`Nominatim 連不上:${error instanceof Error ? error.message : String(error)}`);
    }
    if (!res.ok) return unreachable(`Nominatim 回 ${res.status}`);
    let rows: unknown;
    try {
      rows = await res.json();
    } catch {
      return unreachable("Nominatim 回的不是 JSON");
    }
    const first: unknown = Array.isArray(rows) ? rows[0] : undefined;
    if (typeof first !== "object" || first === null || !("lat" in first) || !("lon" in first)) return { status: "ok", value: null };
    const lat = Number(first.lat);
    const lng = Number(first.lon);
    return { status: "ok", value: Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null };
  }

  async function geocode(address: string): Promise<Result<LatLng, "GEOCODE_FAILED">> {
    const hit = cache[address];
    if (hit) {
      cached += 1;
      return { status: "ok", value: { lat: hit.lat, lng: hit.lng } };
    }
    const parts = normalizeAddress(address);
    if (parts === null) {
      return { status: "error", error: { code: "GEOCODE_FAILED", message: `地址對不到縣市和路名:${address}` } };
    }

    queried += 1;
    // 先用門牌查;有區名時一起帶(city=區、state=縣市),避免對到同縣市別區的同名路
    const queries: Array<Record<string, string>> = [];
    if (parts.street !== null) {
      queries.push(
        parts.district === null
          ? { street: parts.street, city: parts.city, country: "Taiwan" }
          : { street: parts.street, city: parts.district, state: parts.city, country: "Taiwan" },
      );
    }
    queries.push({ q: [parts.road, parts.district, parts.city].filter((p) => p !== null).join(", ") });

    for (const params of queries) {
      const result = await search(params);
      if (result.status === "error") return result;
      if (result.value !== null) {
        cache[address] = { ...result.value, at: new Date().toISOString() };
        return { status: "ok", value: result.value };
      }
    }
    return { status: "error", error: { code: "GEOCODE_FAILED", message: `查不到座標:${address}` } };
  }

  return { geocode, stats: () => ({ queried, cached }) };
}
