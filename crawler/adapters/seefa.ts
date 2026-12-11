/** 只想洗髮 See Fa(seefa)的解析規則:https://www.seefa.com.tw/franchise/ */
import { findByText, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const seefaAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟諮詢/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(加盟諮詢)" } };
  }
  const line = linksOf(doc).find((link) => /聯繫加盟/.test(link.text) && /line\.me|lin\.ee/.test(link.href));

  // 頁面上的信箱、電話只在社群圖示連結裡,不是加盟專用,不收;「34 間」只寫總店數,店數留空
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: line?.href ?? null, email: null, formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
