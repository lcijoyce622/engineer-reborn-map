/** 蘋果203早午餐(apple203)的解析規則:https://apple203.com.tw/store */
import { findByText, findCompanyName, findPhone, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const apple203Adapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /^\s*加盟資訊\s*$/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟資訊」標題" } };
  }
  const lines = linesOf(doc);
  // 頁尾「加盟」標籤後面的電話;預約諮詢的電話是手機,不收
  const label = lines.indexOf("加盟");
  const phone = label === -1 ? null : findPhone(lines[label + 1] ?? "");
  const consent = lines.find((line) => line.includes("有限公司"));

  // 頁尾地址「台北市惠安街15號」沒有「區」,findAddress 抓不到,不收;表單在頁面內,沒有網址
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone, line: null, email: null, formUrl: null },
      hqAddress: null,
      companyName: consent ? findCompanyName(consent) : null,
    },
  };
};
