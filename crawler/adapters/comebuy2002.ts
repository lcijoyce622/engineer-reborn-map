/** COMEBUY(comebuy2002)的解析規則:https://www.comebuy2002.com.tw/join/Franchising_Now/ */
import { findAddress, findByText, findCompanyName, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

const LINE_URL = /^https:\/\/(?:lin\.ee|line\.me|page\.line\.me)\//;

export const comebuy2002Adapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟募集/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟募集」區塊" } };
  }
  const lines = linesOf(doc);
  const after = (label: RegExp): string => {
    const index = lines.findIndex((l) => label.test(l));
    return index === -1 ? "" : (lines[index + 1] ?? "");
  };
  const line = linksOf(doc).find((link) => LINE_URL.test(link.href));
  const company = lines.find((l) => l.includes("有限公司"));

  // 頁尾地址前面有郵遞區號,去掉
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: findPhone(after(/^TEL\s*[:：]$/)),
        line: line?.href ?? null,
        email: findEmail(lines.join("\n")),
        formUrl: null,
      },
      hqAddress: findAddress(after(/^ADD\s*[:：]$/).replace(/^\d{3,6}/, "")),
      companyName: company ? findCompanyName(company) : null,
    },
  };
};
