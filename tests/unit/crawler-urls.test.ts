import { describe, expect, test } from "vitest";
import { filterLinks, isSameSite, keepLink } from "../../crawler/urls";
import type { AdapterOutput } from "../../crawler/types";

const PAGE = "https://www.brand.com.tw/";

function makeOutput(overrides: Partial<AdapterOutput["contacts"]> = {}, briefingUrls: (string | null)[] = []): AdapterOutput {
  return {
    fees: {},
    storeCount: { direct: null, franchise: null },
    areaPing: null,
    briefings: briefingUrls.map((url, i) => ({ date: `2026-12-0${i + 1}`, place: "台北", url })),
    contacts: { phone: null, line: null, email: null, formUrl: null, ...overrides },
    hqAddress: null,
    companyName: null,
  };
}

describe("UNIT-02 網域檢查", () => {
  test("www.brand.com.tw 和 brand.com.tw 同網域", () => {
    expect(isSameSite("www.brand.com.tw", "brand.com.tw")).toBe(true);
    expect(isSameSite("brand.com.tw", "www.brand.com.tw")).toBe(true);
  });

  test("shop.brand.com.tw 算官網子網域", () => {
    expect(isSameSite("shop.brand.com.tw", "brand.com.tw")).toBe(true);
    expect(isSameSite("shop.brand.com.tw", "www.brand.com.tw")).toBe(true);
  });

  test("brand.com.tw.evil.com 不同網域", () => {
    expect(isSameSite("brand.com.tw.evil.com", "brand.com.tw")).toBe(false);
    expect(isSameSite("evilbrand.com.tw", "brand.com.tw")).toBe(false);
  });

  test("line.me、lin.ee 和它們的子網域允許", () => {
    expect(keepLink("https://line.me/R/ti/p/@abc", PAGE).kept).toBe("https://line.me/R/ti/p/@abc");
    expect(keepLink("https://page.line.me/abc", PAGE).kept).toBe("https://page.line.me/abc");
    expect(keepLink("https://lin.ee/abc", PAGE).kept).toBe("https://lin.ee/abc");
    expect(keepLink("https://x.lin.ee/abc", PAGE).kept).toBe("https://x.lin.ee/abc");
    expect(keepLink("https://notline.me/abc", PAGE).kept).toBeNull();
  });
});

describe("ERR-06 連結不是 https 就丟掉", () => {
  test("javascript:、http: 都丟掉,原始連結記在 dropped", () => {
    expect(keepLink("javascript:alert(1)", PAGE)).toEqual({ kept: null, dropped: "javascript:alert(1)" });
    expect(keepLink("http://www.brand.com.tw/x", PAGE)).toEqual({ kept: null, dropped: "http://www.brand.com.tw/x" });
  });

  test("https://lin.ee/abc 和 https://www.brand.com.tw/form 保留", () => {
    expect(keepLink("https://lin.ee/abc", PAGE)).toEqual({ kept: "https://lin.ee/abc", dropped: null });
    expect(keepLink("https://www.brand.com.tw/form", PAGE)).toEqual({
      kept: "https://www.brand.com.tw/form",
      dropped: null,
    });
  });

  test("相對網址用頁面網址補全;href 是 null 兩邊都 null", () => {
    expect(keepLink("/join/form", PAGE).kept).toBe("https://www.brand.com.tw/join/form");
    expect(keepLink(null, PAGE)).toEqual({ kept: null, dropped: null });
  });
});

describe("ERR-05 filterLinks:表單連結在別的網域", () => {
  test("formUrl 變 null,丟掉的網址出現在 droppedLinks", () => {
    const { output, droppedLinks } = filterLinks(
      makeOutput({ formUrl: "https://evil.example.com/form", line: "https://lin.ee/abc" }, ["/briefing", "https://evil.example.com/b"]),
      PAGE,
    );
    expect(output.contacts.formUrl).toBeNull();
    expect(output.contacts.line).toBe("https://lin.ee/abc");
    expect(output.briefings.map((b) => b.url)).toEqual(["https://www.brand.com.tw/briefing", null]);
    expect(droppedLinks).toContain("https://evil.example.com/form");
    expect(droppedLinks).toContain("https://evil.example.com/b");
    expect(droppedLinks).toHaveLength(2);
  });
});

describe("規格安全:連結裡有個人手機號碼就丟掉", () => {
  test("LINE 帳號是 09 開頭的手機號碼 → 丟掉;一般 LINE 帳號保留", () => {
    const page = "https://www.brand.com.tw/join";
    expect(keepLink("https://line.me/ti/p/~0912345678", page)).toEqual({ kept: null, dropped: "https://line.me/ti/p/~0912345678" });
    expect(keepLink("https://line.me/ti/p/~0912-345-678", page).kept).toBeNull();
    expect(keepLink("https://lin.ee/abc123", page).kept).toBe("https://lin.ee/abc123");
  });
});
