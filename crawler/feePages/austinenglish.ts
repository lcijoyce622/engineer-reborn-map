/** 奧斯汀美語(austinenglish)的費用頁解析規則:https://austinenglish.com.tw/奧斯汀美語加盟/ */
import { linesOf, loadHtml } from "../html";
import { free, parseMoney } from "../money";
import type { FeeAdapter } from "../types";

export const austinenglishFeePage: FeeAdapter = (html) => {
  const text = linesOf(loadHtml(html)).join("\n");
  const startup = /啟動資金約為?\s*(新台幣\s*[\d,]+\s*萬元)/.exec(text)?.[1];
  if (!startup) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「啟動資金」" } };
  }
  const noRoyalty = /營收\s*0\s*抽成/.test(text);

  return {
    status: "ok",
    value: {
      fees: {
        totalInvestment: parseMoney(startup, "once"),
        ...(noRoyalty ? { royalty: free("營收 0 抽成", "monthly") } : {}),
      },
      feeNoteText: null,
    },
  };
};
