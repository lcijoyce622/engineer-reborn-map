/** 石一籠湯包(shiyicage)的解析規則:https://www.shiyicage.com.tw/joining.html */
import { findByText, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

// 頁面只有加盟優勢介紹;唯一的電話是手機號碼,不收
export const shiyicageAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /技術加盟|加盟優勢/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(技術加盟)" } };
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
