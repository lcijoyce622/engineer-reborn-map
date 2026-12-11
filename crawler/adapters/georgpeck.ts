/** 喬治派克(georgpeck)的解析規則:https://www.georgpeck.com/Info/201.html?k=2&l1=1207 */
import { findByText, findPhone, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const georgpeckAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /品牌優勢/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「品牌優勢」區塊" } };
  }
  // 頁尾「國際加盟專線」是 +886 開頭,只收「台灣加盟專線」(0800)
  const taiwanLine = linesOf(doc).find((line) => line.includes("台灣加盟專線"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: taiwanLine ? findPhone(taiwanLine) : null, line: null, email: null, formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
