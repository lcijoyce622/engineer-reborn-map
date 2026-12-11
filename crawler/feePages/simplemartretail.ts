/** 美廉社(simplemartretail)的費用頁解析規則:https://www.simplemartretail.com/%E9%80%A3%E9%8E%96%E5%8A%A0%E7%9B%9F/%E5%8A%A0%E7%9B%9F%E4%BB%8B%E7%B4%B9/ */
import { cellsAfter, findByText, linesOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { FeeAdapter } from "../types";

/** 「<標籤><金額原文>」的一行,回標籤後面的原文 */
function itemAfter(lines: string[], label: string): string | null {
  const line = lines.find((l) => l.startsWith(label));
  return line ? line.slice(label.length).trim() : null;
}

export const simplemartretailFeePage: FeeAdapter = (html) => {
  const doc = loadHtml(html);
  const label = findByText(doc, /^\s*投資金額\s*$/);
  // 欄位順序:委託加盟、特許加盟;取第二格(特許加盟)
  const cell = label ? cellsAfter(label)[1] : undefined;
  if (!cell) return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「投資金額」列的特許加盟欄" } };
  const lines = linesOf(cell);
  const franchiseFee = itemAfter(lines, "加盟金");
  const deposit = itemAfter(lines, "履約擔保品");
  if (!franchiseFee || !deposit) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "「投資金額」欄找不到加盟金或履約擔保品" } };
  }
  const fitout = itemAfter(lines, "裝潢費用");

  return {
    status: "ok",
    value: {
      fees: {
        franchiseFee: parseMoney(franchiseFee, "once"),
        deposit: parseMoney(deposit, "once"),
        ...(fitout ? { fitout: parseMoney(fitout, "once") } : {}),
      },
      feeNoteText: null,
    },
  };
};
