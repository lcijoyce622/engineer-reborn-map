/** 丹尼互動美語 Danny Kids(dannykids)的解析規則:https://www.dannykids.com.tw/join.php */
import { findByText, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

// 加盟說明頁只有優勢介紹,沒有費用、聯絡方式,各欄位都給空值
export const dannykidsAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟優勢/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(加盟優勢)" } };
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
