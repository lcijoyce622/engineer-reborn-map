/** 美國衣樂洗(yilexilaundry)的費用頁解析規則:https://www.yilexilaundry.com.tw/faq/ */
import { linesOf, loadHtml } from "../html";
import { free, parseMoney } from "../money";
import type { FeeAdapter } from "../types";

/** 問題那一行的下一行就是答案 */
function answerOf(lines: string[], question: RegExp): string | null {
  const index = lines.findIndex((l) => question.test(l));
  return index === -1 ? null : (lines[index + 1] ?? null);
}

export const yilexilaundryFeePage: FeeAdapter = (html) => {
  const lines = linesOf(loadHtml(html));
  const budget = answerOf(lines, /投資預算約多少/);
  const total = budget ? /^大約\s*([^，,。]+)/.exec(budget)?.[1] : undefined;
  if (!total) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「投資預算約多少」的答案" } };
  }
  const franchise = answerOf(lines, /需要加盟金嗎/);
  const noFee = franchise ? /^完全不用額外再收加盟費用/.exec(franchise)?.[0] : undefined;

  return {
    status: "ok",
    value: {
      fees: {
        ...(noFee ? { franchiseFee: free(noFee, "once") } : {}),
        totalInvestment: parseMoney(total, "once"),
      },
      feeNoteText: null,
    },
  };
};
