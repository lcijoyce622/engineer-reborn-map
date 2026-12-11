/** 朝揚美語(jaouyang)的費用頁解析規則:https://www.jaouyang.com/article_d.php?lang=tw&tb=12&id=330&ot=all */
import { linesOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { FeeAdapter } from "../types";

/** 「A.加盟金：30萬」這類條列,回冒號後面的原文 */
function itemValue(lines: string[], label: string): string | null {
  for (const line of lines) {
    const match = new RegExp(`^[A-Z]\\.\\s*${label}[:：]\\s*(.+)$`).exec(line);
    if (match) return match[1].trim();
  }
  return null;
}

export const jaouyangFeePage: FeeAdapter = (html) => {
  const lines = linesOf(loadHtml(html));
  const total = lines.map((l) => /初期投資金額大約為\s*([^，,。]+)/.exec(l)?.[1]?.trim()).find((m) => m !== undefined);
  if (!total) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「初期投資金額」" } };
  }
  const franchiseFee = itemValue(lines, "加盟金");
  const deposit = itemValue(lines, "保證金");
  const fitout = itemValue(lines, "CI裝潢");

  return {
    status: "ok",
    value: {
      fees: {
        ...(franchiseFee ? { franchiseFee: parseMoney(franchiseFee, "once") } : {}),
        ...(deposit ? { deposit: parseMoney(deposit, "once") } : {}),
        ...(fitout ? { fitout: parseMoney(fitout, "once") } : {}),
        totalInvestment: parseMoney(total, "once"),
      },
      feeNoteText: null,
    },
  };
};
