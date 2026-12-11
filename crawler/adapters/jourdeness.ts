/** 佐登妮絲(jourdeness)的解析規則:https://www.jourdeness.com.tw/tw/news/content/join-jourdeness */
import { findByText, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

const LINE_URL = /^https:\/\/(?:lin\.ee|line\.me|page\.line\.me)\//;

export const jourdenessAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟諮詢專線/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟諮詢專線」區塊" } };
  }
  const lines = linesOf(doc);
  const after = (label: RegExp): string => {
    const index = lines.findIndex((l) => label.test(l));
    return index === -1 ? "" : (lines[index + 1] ?? "");
  };
  const line = linksOf(doc).find((link) => LINE_URL.test(link.href));

  // 加盟專線後面的分機不收,只留市話
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: findPhone(after(/^加盟諮詢專線$/)),
        line: line?.href ?? null,
        email: findEmail(after(/^加盟諮詢 Email$/)),
        formUrl: null,
      },
      hqAddress: null,
      companyName: null,
    },
  };
};
