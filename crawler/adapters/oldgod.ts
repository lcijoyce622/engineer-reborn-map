/** 老先覺麻辣窯燒鍋(oldgod)的解析規則:https://www.oldgod.com.tw/about2/4 */
import { findByText, findCompanyName, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

const LINE_URL = /^https:\/\/(?:lin\.ee|line\.me|page\.line\.me)\//;

export const oldgodAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟專線/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟專線」" } };
  }
  const lines = linesOf(doc);
  const links = linksOf(doc);
  const hotline = lines.find((l) => l.includes("加盟專線"));
  const company = lines.find((l) => l.includes("有限公司"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: hotline ? findPhone(hotline) : null,
        line: links.find((l) => LINE_URL.test(l.href))?.href ?? null,
        email: null,
        formUrl: links.find((l) => l.text === "我要加盟")?.href ?? null,
      },
      hqAddress: null,
      companyName: company ? findCompanyName(company) : null,
    },
  };
};
