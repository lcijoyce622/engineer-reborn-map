/** 蕃茄先生(tomato-co)的費用頁解析規則:https://tomato-co.com.tw/國內加盟申請/ */
import { linesOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { FeeAdapter } from "../types";

export const tomatoCoFeePage: FeeAdapter = (html) => {
  const text = linesOf(loadHtml(html)).join("\n");
  const total = /建議總投資額[^)）\n]*?\d+\s*萬元以上/.exec(text)?.[0];
  if (!total) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「建議總投資額」" } };
  }

  return { status: "ok", value: { fees: { totalInvestment: parseMoney(total, "once") }, feeNoteText: null } };
};
