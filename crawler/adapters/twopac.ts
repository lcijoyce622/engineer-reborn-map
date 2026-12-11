/** 2派克雞排(twopac)的解析規則:https://www.twopac.com.tw/franchise */
import { findByText, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const twopacAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /^\s*加盟專區\s*$/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟專區」標題" } };
  }
  const line = linksOf(doc).find((link) => /^https:\/\/line\.me\//.test(link.href));

  // 加盟條件是圖片;頁面上的 email 是澳洲加盟窗口、電話是大陸手機,都不收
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
