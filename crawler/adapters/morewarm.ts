/** 莫忘鯛魚燒(morewarm)的解析規則:https://www.morewarm.com.tw/service/4 */
import { findAddress, findByText, findCompanyName, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

const LINE_URL = /^https:\/\/(?:lin\.ee|line\.me|page\.line\.me)\//;

export const morewarmAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /合作流程/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(合作流程)" } };
  }
  const lines = linesOf(doc);
  const text = lines.join("\n");
  const links = linksOf(doc);
  const company = lines.find((l) => /^公司名稱[：:]/.test(l));

  // 頁面上的兩支電話都是手機,findPhone 會丟掉;三種店型的坪數各自獨立,不收
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: findPhone(text),
        line: links.find((l) => LINE_URL.test(l.href))?.href ?? null,
        email: findEmail(text),
        formUrl: links.find((l) => l.text === "與我聯繫")?.href ?? null,
      },
      hqAddress: findAddress(text),
      companyName: company ? findCompanyName(company) : null,
    },
  };
};
