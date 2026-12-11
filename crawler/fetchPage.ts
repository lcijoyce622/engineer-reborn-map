/** 抓網頁:照 robots.txt 和間隔、轉址限同網域、2 MB 和 30 秒上限、只收網頁(docs/tech-v1.md「安全」爬蟲防護)。 */
import type { CrawlErrorCode, Result } from "@/lib/brands/types";
import {
  FETCH_DELAY_MS,
  FETCH_TIMEOUT_MS,
  MAX_REDIRECTS,
  MAX_RESPONSE_BYTES,
  USER_AGENT,
} from "./config";
import { crawlDelayOf, parseRobots, robotsAllows } from "./robots";
import type { FetchedPage } from "./types";
import { isSameSite } from "./urls";

type FetchImpl = typeof fetch;

export type RequestOptions = {
  fetchImpl?: FetchImpl;
  timeoutMs?: number;
  maxBytes?: number;
};

/** 一次請求的原始結果(還沒判斷狀態碼和格式) */
export type RawResponse = { status: number; contentType: string; body: string; finalUrl: string };

type Failure = { status: "error"; error: { code: CrawlErrorCode; message: string } };

function fail(code: CrawlErrorCode, message: string): Failure {
  return { status: "error", error: { code, message } };
}

function isRedirect(status: number): boolean {
  return status >= 300 && status < 400;
}

function isTimeout(error: unknown): boolean {
  return error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
}

/** 編碼:先看 Content-Type,沒有再看前 2048 位元組的 <meta>;都沒有用 utf-8 */
function charsetOf(contentType: string, bytes: Uint8Array): string {
  const fromHeader = /charset=["']?([\w-]+)/i.exec(contentType)?.[1];
  if (fromHeader) return fromHeader;
  const head = new TextDecoder("latin1").decode(bytes.subarray(0, 2048));
  return /<meta[^>]+charset=["']?([\w-]+)/i.exec(head)?.[1] ?? "utf-8";
}

function decode(bytes: Uint8Array, contentType: string): string {
  try {
    return new TextDecoder(charsetOf(contentType, bytes)).decode(bytes);
  } catch {
    // 不認得的編碼名稱
    return new TextDecoder("utf-8").decode(bytes);
  }
}

/** 邊讀邊算位元組;超過上限就中斷,回 null */
async function readCapped(response: Response, maxBytes: number): Promise<Uint8Array | null> {
  const declared = Number(response.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > maxBytes) {
    await response.body?.cancel();
    return null;
  }
  if (!response.body) return new Uint8Array();
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

/**
 * 發一次請求並跟完轉址;每一跳都要跟 siteUrl 同網域,不是就不發出請求。
 * 不判斷狀態碼和格式(robots.txt 和加盟頁的判斷不同)。
 */
export async function requestText(
  url: string,
  siteUrl: string,
  options: RequestOptions = {},
): Promise<Result<RawResponse, CrawlErrorCode>> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? FETCH_TIMEOUT_MS;
  const maxBytes = options.maxBytes ?? MAX_RESPONSE_BYTES;
  const siteHost = new URL(siteUrl).hostname;
  // 逾時算整次(含轉址),不是每一跳各 30 秒
  const signal = AbortSignal.timeout(timeoutMs);

  let current = url;
  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
      const response = await fetchImpl(current, {
        redirect: "manual",
        headers: { "User-Agent": USER_AGENT, Accept: "text/html,text/plain;q=0.9,*/*;q=0.1" },
        signal,
      });
      if (isRedirect(response.status)) {
        await response.body?.cancel();
        const location = response.headers.get("location");
        if (!location) return fail("HTTP_FAILED", `${current} 轉址沒有目的地`);
        const next = new URL(location, current);
        if (!isSameSite(next.hostname, siteHost)) {
          return fail("REDIRECTED_OFFSITE", `${current} 轉址到別的網域:${next.href}`);
        }
        current = next.href;
        continue;
      }
      const contentType = response.headers.get("content-type") ?? "";
      const bytes = await readCapped(response, maxBytes);
      if (!bytes) return fail("TOO_LARGE", `${current} 超過 ${maxBytes} 位元組`);
      return {
        status: "ok",
        value: { status: response.status, contentType, body: decode(bytes, contentType), finalUrl: current },
      };
    }
    return fail("HTTP_FAILED", `${url} 轉址超過 ${MAX_REDIRECTS} 次`);
  } catch (error) {
    if (isTimeout(error)) return fail("TIMEOUT", `${current} 超過 ${timeoutMs} 毫秒沒有回應`);
    const reason = error instanceof Error ? `${error.message}${error.cause ? `(${String(error.cause)})` : ""}` : String(error);
    return fail("HTTP_FAILED", `${current} 連不上:${reason}`);
  }
}

/** 抓加盟頁:狀態碼和格式都要對才算成功 */
export async function fetchPage(
  url: string,
  options: RequestOptions = {},
): Promise<Result<FetchedPage, CrawlErrorCode>> {
  const result = await requestText(url, url, options);
  if (result.status === "error") return result;
  const { status, contentType, body, finalUrl } = result.value;
  if (status === 401 || status === 403 || status === 429) {
    return fail("HTTP_BLOCKED", `${url} 回 ${status},不繞過`);
  }
  if (status < 200 || status >= 300) return fail("HTTP_FAILED", `${url} 回 ${status}`);
  if (!/^\s*(text\/html|application\/xhtml\+xml)/i.test(contentType)) {
    return fail("NOT_HTML", `${url} 不是網頁(${contentType || "沒有 Content-Type"})`);
  }
  return { status: "ok", value: { html: body, finalUrl } };
}

export type PoliteFetcherDeps = RequestOptions & {
  sleep: (ms: number) => Promise<void>;
  now: () => number;
  delayMs?: number;
};

type SiteState = {
  lastRequestAt: number | null;
  /** robots.txt 的結果:允許哪些路徑和間隔,或讀不到的原因 */
  robots: Result<{ rules: ReturnType<typeof parseRobots>; delayMs: number }, CrawlErrorCode> | null;
};

/**
 * 有禮貌的抓取器:同一個網站第一次先讀 robots.txt;同一個網站兩次請求至少間隔
 * max(delayMs, Crawl-delay);robots 不允許或讀不到就不抓加盟頁。不同網站不用等。
 */
export function createPoliteFetcher(deps: PoliteFetcherDeps) {
  const baseDelay = deps.delayMs ?? FETCH_DELAY_MS;
  const sites = new Map<string, SiteState>();

  async function waitTurn(site: SiteState, delayMs: number) {
    if (site.lastRequestAt !== null) {
      const wait = site.lastRequestAt + delayMs - deps.now();
      if (wait > 0) await deps.sleep(wait);
    }
    site.lastRequestAt = deps.now();
  }

  async function loadRobots(origin: string, site: SiteState) {
    await waitTurn(site, baseDelay);
    const result = await requestText(`${origin}/robots.txt`, origin, deps);
    if (result.status === "error") {
      // 轉址到別的網域、太大這類:當成讀不到
      site.robots = result;
      return;
    }
    const { status, body } = result.value;
    if (status >= 500) {
      site.robots = fail("ROBOTS_DISALLOWED", `${origin}/robots.txt 回 ${status},讀不到規則就不抓`);
    } else if (status >= 400) {
      // RFC 9309:4xx 視為沒有限制
      site.robots = { status: "ok", value: { rules: parseRobots(""), delayMs: baseDelay } };
    } else {
      const rules = parseRobots(body);
      const delayMs = Math.max(baseDelay, crawlDelayOf(rules) * 1000);
      site.robots = { status: "ok", value: { rules, delayMs } };
    }
  }

  return {
    async fetchPage(url: string): Promise<Result<FetchedPage, CrawlErrorCode>> {
      const target = new URL(url);
      let site = sites.get(target.origin);
      if (!site) {
        site = { lastRequestAt: null, robots: null };
        sites.set(target.origin, site);
        await loadRobots(target.origin, site);
      }
      const robots = site.robots;
      if (!robots || robots.status === "error") {
        return robots ?? fail("ROBOTS_DISALLOWED", `${target.origin} 沒有 robots 結果`);
      }
      if (!robotsAllows(robots.value.rules, target.pathname + target.search)) {
        return fail("ROBOTS_DISALLOWED", `${url} 被 robots.txt 禁止`);
      }
      await waitTurn(site, robots.value.delayMs);
      return fetchPage(url, deps);
    },
  };
}
