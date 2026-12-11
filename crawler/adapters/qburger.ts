/** Q Burger(qburger)的解析規則:https://www.qburger.com.tw/page/franchise-info */
import { findByText, findCompanyName, findPhone, linksOf, loadHtml, textOf } from "../html";
import type { BrandAdapter } from "../types";

// 頁面上的「十年展店破三百家」「400 家門市」只出現在媒體報導標題,沒分直營加盟,不收門市數
export const qburgerAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /立即加盟/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(立即加盟)" } };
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
      contacts: { phone: findPhone(text), line: null, email: null, formUrl: form?.href ?? null },
      hqAddress: null,
      companyName: findCompanyName(text),
    },
  };
};
