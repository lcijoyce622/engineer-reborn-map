/** 火岩堂炙燒雞排(redorange-fire)的解析規則:https://www.redorange.com.tw/fire/join/ */
import { findByText, findCompanyName, findPhone, linesOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

export const redorangeFireAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /歡迎了解火岩堂加盟創業/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「歡迎了解火岩堂加盟創業」區塊" } };
  }
  const lines = linesOf(doc);
  const text = lines.join("\n");

  // 官網寫「2026年12月底前」的限時優惠:0 加盟金、0 權利金、36 萬開店全設備
  const fees: AdapterOutput["fees"] = {};
  if (/(?<!\d)0\s*加盟金/.test(text)) fees.franchiseFee = { raw: "0加盟金", min: 0, max: 0, period: "once" };
  if (/(?<!\d)0\s*權利金/.test(text)) fees.royalty = { raw: "0權利金", min: 0, max: 0, period: "monthly" };
  const fitout = /\d+(?:\.\d+)?\s*萬開店全設備/.exec(text);
  if (fitout) fees.fitout = parseMoney(fitout[0], "once");

  const callLine = lines.find((line) => line.includes("來電洽詢"));
  // 頁尾「©2019-2023酷橘子有限公司」:去掉前面的年份再找公司名
  const companyLine = lines.find((line) => line.includes("有限公司"));

  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: callLine ? findPhone(callLine) : null, line: null, email: null, formUrl: null },
      hqAddress: null,
      companyName: companyLine ? findCompanyName(companyLine.replace(/^©[\dˇ\s-]*/, "")) : null,
    },
  };
};
