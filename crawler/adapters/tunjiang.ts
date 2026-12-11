/** 豚將日本拉麵(tunjiang)的解析規則:https://www.tunjiang.com.tw/news.php?cID=4 */
import { findByText, findCompanyName, findEmail, findPhone, linesOf, linksOf, loadHtml, textOf } from "../html";
import type { BrandAdapter } from "../types";

export const tunjiangAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /創業加盟/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(創業加盟)" } };
  }
  const text = textOf(doc);
  const form = linksOf(doc).find((link) => /立即加盟/.test(link.text));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: findPhone(text), line: null, email: findEmail(text), formUrl: form?.href ?? null },
      hqAddress: null,
      companyName: findCompanyName(linesOf(doc).find((l) => l.includes("有限公司")) ?? ""),
    },
  };
};
