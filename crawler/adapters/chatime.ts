/** 日出茶太 Chatime(chatime)的解析規則:https://www.chatime.com.tw/zh/franchise-2/ */
import { findByText, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const chatimeAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /^\s*加盟夥伴\s*$/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟夥伴」標題" } };
  }

  // 加盟頁的內容都是圖片,沒有可讀的文字:回全空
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
