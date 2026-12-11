/** 移花宮古法頭湯舒養(yihuapalace)的解析規則:https://www.yihuapalace.com/franchise/ */
import { findByText, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

// 頁面只有加盟洽詢的 LINE;頁尾地址都是門市,不收
export const yihuapalaceAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟洽詢/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟洽詢」連結" } };
  }
  const line = linksOf(doc).find((l) => /加盟洽詢/.test(l.text) && /^https:\/\/line\.me\//.test(l.href));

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
