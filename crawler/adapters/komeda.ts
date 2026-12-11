/** 客美多咖啡(komeda)的解析規則:https://komeda.com.tw/join_us */
import { findByText, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const komedaAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟客美多咖啡的優勢/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟客美多咖啡的優勢」區塊" } };
  }
  // 費用、說明會都是圖片;只有「加盟諮詢」按鈕的表單網址
  const form = linksOf(doc).find((l) => l.text === "加盟諮詢");

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: null, formUrl: form?.href ?? null },
      hqAddress: null,
      companyName: null,
    },
  };
};
