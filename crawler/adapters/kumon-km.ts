/** 公文式(kumon-km)的解析規則:https://www.kumon-km.com.tw/franchise/join/join.jsp */
import { findAddress, findByText, findCompanyName, findEmail, findPhone, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const kumonKmAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /KUMON教室加盟步驟/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「KUMON教室加盟步驟」區塊" } };
  }
  const lines = linesOf(doc);
  const text = lines.join("\n");
  const agent = lines.find((l) => l.startsWith("台灣總代理"));

  // 頁尾列的是台灣總代理的聯絡資料
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: findPhone(text), line: null, email: findEmail(text), formUrl: null },
      hqAddress: findAddress(text),
      companyName: agent ? findCompanyName(agent) : null,
    },
  };
};
