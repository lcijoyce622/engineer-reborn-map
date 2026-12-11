/** 紅橘子精緻早午餐(redorange-brunch)的解析規則:https://www.redorange.com.tw/redorange/join/ */
import { findByText, findCompanyName, findPhone, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const redorangeBrunchAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /線上加盟/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「線上加盟」區塊" } };
  }
  const lines = linesOf(doc);
  const callLine = lines.find((line) => line.includes("來電洽詢"));
  // 頁尾「©2019-202ˇ6酷橘子有限公司」:去掉前面的年份再找公司名
  const companyLine = lines.find((line) => line.includes("有限公司"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: callLine ? findPhone(callLine) : null, line: null, email: null, formUrl: null },
      hqAddress: null,
      companyName: companyLine ? findCompanyName(companyLine.replace(/^©[\dˇ\s-]*/, "")) : null,
    },
  };
};
