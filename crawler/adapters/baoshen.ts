/** 寶神日式涮涮鍋(baoshen)的解析規則:https://www.baoshen.com.tw/product.html */
import { findByText, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

// 頁面只有手機號碼的加盟專線,沒有其他可收的欄位,結果全空
export const baoshenAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟專線/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟專線」區塊" } };
  }
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: null, formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
