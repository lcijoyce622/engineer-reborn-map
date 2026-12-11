/** 7-ELEVEN(seven-eleven)的費用頁解析規則:https://www.7-11.com.tw/fr/way.asp */
import { cellsAfter, findByText, linesOf, loadHtml } from "../html";
import { parseCashOption, parseMoney } from "../money";
import type { FeeAdapter } from "../types";

export const sevenElevenFeePage: FeeAdapter = (html) => {
  const doc = loadHtml(html);
  const labels = { franchiseFee: /^\s*加\s*盟\s*金\s*$/, deposit: /^\s*履約擔保\s*$/, fitout: /^\s*裝潢費用\s*$/ };
  const fees: Partial<Record<keyof typeof labels, ReturnType<typeof parseMoney>>> = {};
  for (const [key, pattern] of Object.entries(labels) as [keyof typeof labels, RegExp][]) {
    const label = findByText(doc, pattern);
    if (!label) return { status: "error", error: { code: "PARSE_FAILED", message: `找不到「${key}」列` } };
    // 第一格是特許加盟,第二格是委託加盟
    const raw = linesOf(cellsAfter(label)[0] ?? label).join("");
    if (raw === "") return { status: "error", error: { code: "PARSE_FAILED", message: `「${key}」列沒有特許加盟的內容` } };
    // 履約擔保寫「現金 60 萬或不動產」:取現金的金額
    fees[key] = key === "deposit" ? parseCashOption(raw, "once") : parseMoney(raw, "once");
  }
  return { status: "ok", value: { fees, feeNoteText: null } };
};
