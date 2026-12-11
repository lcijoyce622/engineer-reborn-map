/** 成真咖啡(cometrue-coffee)的解析規則:https://www.cometrue-coffee.com/franchise */
import { findByText, findCompanyName, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const cometrueCoffeeAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /創業加盟專區/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「創業加盟專區」頁面標題" } };
  }
  // 頁面內容靠 JavaScript 產生,抓到的 HTML 只有頁尾的公司名
  const companyLine = linesOf(doc).find((line) => line.includes("有限公司"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: null, formUrl: null },
      hqAddress: null,
      companyName: companyLine ? findCompanyName(companyLine) : null,
    },
  };
};
