/** 多那之(donutes)的解析規則:https://www.donutes.com.tw/donutes/tw/franchise */
import { findByText, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

// 頁尾電話寫成「07 - 3120799」,先把連字號前後的空白去掉;加盟表單在頁面內,沒有網址
export const donutesAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟優勢/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟優勢」區塊" } };
  }
  const telLine = linesOf(doc).find((l) => /^TEL\b/.test(l));
  const line = linksOf(doc).find((link) => /line\.me|lin\.ee/.test(link.href));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: telLine ? findPhone(telLine.replace(/\s*-\s*/g, "-")) : null, line: line?.href ?? null, email: null, formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
