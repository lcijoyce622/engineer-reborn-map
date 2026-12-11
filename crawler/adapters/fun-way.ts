/** 粉味車輪餅(fun-way)的解析規則:https://www.fun-way.com.tw/ */
import { findByText, linesOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

export const funWayAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /^\s*加盟資訊\s*$/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟資訊」區塊" } };
  }
  const lines = linesOf(doc);
  const capture = (pattern: RegExp): string | null => {
    for (const line of lines) {
      const m = pattern.exec(line);
      if (m) return m[1];
    }
    return null;
  };

  // 金額用中文數字寫(十六萬八千圓),parseMoney 看不懂,只留原文
  const fees: AdapterOutput["fees"] = {};
  const fitout = capture(/其中(\S+?)包含/);
  if (fitout) fees.fitout = parseMoney(fitout, "once");
  const total = capture(/自備(\S+?)資金/);
  if (total) fees.totalInvestment = parseMoney(total, "once");
  // 「不另收保證金」:保證金就是 0 元
  if (lines.some((line) => line.includes("不另收保證金"))) {
    fees.deposit = { raw: "不另收保證金", min: 0, max: 0, period: "once" };
  }

  // 頁尾聯絡人電話是手機號碼,各分店的電話地址不是總部,都不收
  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: null, formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
