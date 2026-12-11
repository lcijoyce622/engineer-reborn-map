/** KUMON 公文式教室(kumon-km)的費用頁解析規則:https://www.kumon-km.com.tw/franchise/investment/investment.jsp */
import { findByText, linesOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { FeeAdapter } from "../types";
import { YUAN_PER_WAN } from "@/lib/brands/constants";

export const kumonKmFeePage: FeeAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /資金比例/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「資金比例」區塊" } };
  }
  const text = linesOf(doc).join("\n");
  // 加盟金那句「30萬初始加盟金,凡是完成簽約者享有加盟金16萬」:記成 16～30 萬,整句照抄
  const franchiseFee = /(\d+)\s*萬初始加盟金[^。\n]*?加盟金\s*(\d+)\s*萬/.exec(text) ?? /\d+\s*萬初始加盟金[^。\n]*/.exec(text);
  const deposit = /(\d+\s*萬)保證金/.exec(text)?.[1];
  const royalty = /(\d+\s*萬)權利金預付/.exec(text)?.[1];
  const total = /建議開班投資準備(約?\s*\d+\s*萬元)/.exec(text)?.[1];
  if (!franchiseFee) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「初始加盟金」" } };
  }

  return {
    status: "ok",
    value: {
      fees: {
        franchiseFee:
          franchiseFee[2] !== undefined
            ? { raw: franchiseFee[0], min: Number(franchiseFee[2]) * YUAN_PER_WAN, max: Number(franchiseFee[1]) * YUAN_PER_WAN, period: "once" }
            : parseMoney(franchiseFee[0], "once"),
        ...(deposit ? { deposit: parseMoney(deposit, "once") } : {}),
        ...(royalty ? { royalty: parseMoney(royalty, "once") } : {}),
        ...(total ? { totalInvestment: parseMoney(total, "once") } : {}),
      },
      feeNoteText: null,
    },
  };
};
