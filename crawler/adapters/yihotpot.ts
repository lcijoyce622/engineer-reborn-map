/** 藝鍋物(yihotpot)的解析規則:https://www.yihotpot.com.tw/service/4 */
import { findByText, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const yihotpotAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /Franchise Opportunity/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(Franchise Opportunity)" } };
  }

  // 加盟專線是手機號碼,不收;頁面沒有費用、地址
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: null,
        line: linksOf(doc).find((l) => /line\.me/.test(l.href))?.href ?? null,
        email: null,
        formUrl: null,
      },
      hqAddress: null,
      companyName: null,
    },
  };
};
