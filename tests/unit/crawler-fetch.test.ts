/** 抓網頁:轉址、大小、逾時、狀態碼、格式、robots、間隔和 User-Agent(plan T-006 ERR-01～04、ERR-07～09、ACT-04)。 */
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { FETCH_TIMEOUT_MS, MAX_RESPONSE_BYTES, USER_AGENT } from "@/crawler/config";
import { createPoliteFetcher, fetchPage } from "@/crawler/fetchPage";

type Handler = (req: IncomingMessage, res: ServerResponse) => void;

let server: Server;
let port = 0;
let handler: Handler = (_req, res) => res.end();
/** 每個請求記下 Host 標頭、路徑和 User-Agent */
let requests: { host: string; path: string; userAgent: string }[] = [];

beforeAll(async () => {
  server = createServer((req, res) => {
    requests.push({ host: req.headers.host ?? "", path: req.url ?? "", userAgent: req.headers["user-agent"] ?? "" });
    handler(req, res);
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  port = (server.address() as AddressInfo).port;
});

afterAll(async () => {
  server.closeAllConnections();
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

afterEach(() => {
  requests = [];
  handler = (_req, res) => res.end();
});

const base = () => `http://127.0.0.1:${port}`;
const html = (res: ServerResponse, body: string, status = 200) => {
  res.writeHead(status, { "Content-Type": "text/html; charset=utf-8" });
  res.end(body);
};

describe("fetchPage 上限", () => {
  it("ERR-01a 帶 Content-Length 超過 2 MB → TOO_LARGE", async () => {
    handler = (_req, res) => {
      res.writeHead(200, { "Content-Type": "text/html", "Content-Length": String(MAX_RESPONSE_BYTES + 1) });
      res.end("a".repeat(MAX_RESPONSE_BYTES + 1));
    };
    const result = await fetchPage(`${base()}/big`);
    expect(result.status === "error" && result.error.code).toBe("TOO_LARGE");
    expect(MAX_RESPONSE_BYTES).toBe(2 * 1024 * 1024);
  });

  it("ERR-01b 分段傳輸、不帶長度,超過 2 MB → TOO_LARGE", async () => {
    handler = (_req, res) => {
      res.writeHead(200, { "Content-Type": "text/html" });
      const chunk = "a".repeat(64 * 1024);
      for (let sent = 0; sent <= MAX_RESPONSE_BYTES; sent += chunk.length) res.write(chunk);
      res.end();
    };
    const result = await fetchPage(`${base()}/chunked`);
    expect(result.status === "error" && result.error.code).toBe("TOO_LARGE");
  });

  it("ERR-02 沒有回應 → TIMEOUT", async () => {
    handler = () => {
      // 不回應
    };
    const result = await fetchPage(`${base()}/slow`, { timeoutMs: 200 });
    expect(result.status === "error" && result.error.code).toBe("TIMEOUT");
    expect(FETCH_TIMEOUT_MS).toBe(30_000);
  });
});

describe("fetchPage 轉址", () => {
  it("ERR-03 轉址到別的主機 → REDIRECTED_OFFSITE,第二個主機沒收到請求", async () => {
    handler = (req, res) => {
      res.writeHead(302, { Location: `http://localhost:${port}/landing` });
      res.end();
    };
    const result = await fetchPage(`${base()}/join`);
    expect(result.status === "error" && result.error.code).toBe("REDIRECTED_OFFSITE");
    expect(requests.filter((r) => r.host === `localhost:${port}`).length).toBe(0);
  });

  it("ERR-04 同網域轉址照常跟,拿到最後頁面", async () => {
    handler = (req, res) => {
      if (req.url === "/join") {
        res.writeHead(301, { Location: "/join/" });
        res.end();
      } else html(res, "<p>最後頁面</p>");
    };
    const result = await fetchPage(`${base()}/join`);
    expect(result).toEqual({ status: "ok", value: { html: "<p>最後頁面</p>", finalUrl: `${base()}/join/` } });
  });
});

describe("fetchPage 狀態碼和格式", () => {
  it("ERR-07 403 → HTTP_BLOCKED,500 → HTTP_FAILED,各只請求 1 次", async () => {
    handler = (req, res) => html(res, "x", req.url === "/blocked" ? 403 : 500);
    const blocked = await fetchPage(`${base()}/blocked`);
    const failed = await fetchPage(`${base()}/broken`);
    expect(blocked.status === "error" && blocked.error.code).toBe("HTTP_BLOCKED");
    expect(failed.status === "error" && failed.error.code).toBe("HTTP_FAILED");
    expect(requests.filter((r) => r.path === "/blocked").length).toBe(1);
    expect(requests.filter((r) => r.path === "/broken").length).toBe(1);
  });

  it("ERR-08 不是網頁 → NOT_HTML", async () => {
    handler = (_req, res) => {
      res.writeHead(200, { "Content-Type": "application/pdf" });
      res.end("%PDF");
    };
    const result = await fetchPage(`${base()}/file.pdf`);
    expect(result.status === "error" && result.error.code).toBe("NOT_HTML");
  });

  it("big5 網頁照 Content-Type 解碼", async () => {
    handler = (_req, res) => {
      res.writeHead(200, { "Content-Type": "text/html; charset=big5" });
      res.end(Buffer.from([0xa5, 0x5b, 0xb7, 0xf9])); // 「加盟」的 big5
    };
    const result = await fetchPage(`${base()}/big5`);
    expect(result.status === "ok" && result.value.html).toBe("加盟");
  });
});

/** 假的時鐘:sleep 只把時間往前推,記下等了多久 */
function fakeClock() {
  let time = 0;
  const waits: number[] = [];
  return {
    waits,
    now: () => time,
    sleep: async (ms: number) => {
      waits.push(ms);
      time += ms;
    },
  };
}

describe("有禮貌的抓取器", () => {
  it("ERR-09a robots 不允許 → ROBOTS_DISALLOWED,加盟頁沒被請求", async () => {
    handler = (req, res) =>
      req.url === "/robots.txt" ? res.end("User-agent: *\nDisallow: /join") : html(res, "加盟頁");
    const fetcher = createPoliteFetcher({ ...fakeClock() });
    const result = await fetcher.fetchPage(`${base()}/join`);
    expect(result.status === "error" && result.error.code).toBe("ROBOTS_DISALLOWED");
    expect(requests.filter((r) => r.path === "/join").length).toBe(0);
  });

  it("ERR-09b robots 回 503 → ROBOTS_DISALLOWED,加盟頁沒被請求", async () => {
    handler = (req, res) => (req.url === "/robots.txt" ? html(res, "忙", 503) : html(res, "加盟頁"));
    const fetcher = createPoliteFetcher({ ...fakeClock() });
    const result = await fetcher.fetchPage(`${base()}/join`);
    expect(result.status === "error" && result.error.code).toBe("ROBOTS_DISALLOWED");
    expect(requests.filter((r) => r.path === "/join").length).toBe(0);
  });

  it("ERR-09c robots 回 404 → 照抓", async () => {
    handler = (req, res) => (req.url === "/robots.txt" ? html(res, "沒有", 404) : html(res, "加盟頁"));
    const fetcher = createPoliteFetcher({ ...fakeClock() });
    const result = await fetcher.fetchPage(`${base()}/join`);
    expect(result.status === "ok" && result.value.html).toBe("加盟頁");
    expect(requests.filter((r) => r.path === "/join").length).toBe(1);
  });

  it("ERR-09d robots 連不上 → HTTP_FAILED,加盟頁不抓", async () => {
    // 先開再關一個伺服器,拿到一個沒人聽的埠
    const closed = createServer();
    await new Promise<void>((resolve) => closed.listen(0, "127.0.0.1", resolve));
    const closedPort = (closed.address() as AddressInfo).port;
    await new Promise<void>((resolve) => closed.close(() => resolve()));
    const fetcher = createPoliteFetcher({ ...fakeClock() });
    const result = await fetcher.fetchPage(`http://127.0.0.1:${closedPort}/join`);
    expect(result.status === "error" && result.error.code).toBe("HTTP_FAILED");
  });

  it("ACT-04 同網站間隔 10000 毫秒,Crawl-delay 20 時 20000 毫秒;每個請求帶 USER_AGENT", async () => {
    handler = (req, res) => (req.url === "/robots.txt" ? html(res, "沒有", 404) : html(res, "頁"));
    const clock = fakeClock();
    const fetcher = createPoliteFetcher(clock);
    await fetcher.fetchPage(`${base()}/a`);
    expect(clock.waits).toEqual([10_000]); // robots.txt 之後等一次

    handler = (req, res) =>
      req.url === "/robots.txt" ? res.end("User-agent: *\nCrawl-delay: 20\nAllow: /") : html(res, "頁");
    const slowClock = fakeClock();
    const slowFetcher = createPoliteFetcher(slowClock);
    await slowFetcher.fetchPage(`${base()}/a`);
    await slowFetcher.fetchPage(`${base()}/b`);
    expect(slowClock.waits).toEqual([20_000, 20_000]);

    expect(requests.length).toBeGreaterThan(0);
    expect(requests.every((r) => r.userAgent === USER_AGENT)).toBe(true);
  });

  it("ACT-04 不同網站不用等", async () => {
    handler = (req, res) => (req.url === "/robots.txt" ? html(res, "沒有", 404) : html(res, "頁"));
    const clock = fakeClock();
    const fetcher = createPoliteFetcher(clock);
    await fetcher.fetchPage(`http://127.0.0.1:${port}/a`);
    const before = clock.waits.length;
    await fetcher.fetchPage(`http://localhost:${port}/a`); // 不同主機名 = 不同網站,robots 先抓,不用等
    expect(clock.waits.length).toBe(before + 1); // 只有新網站 robots 之後那一次
  });
});
