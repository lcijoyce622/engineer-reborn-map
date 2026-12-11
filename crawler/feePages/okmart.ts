/** OK mart(okmart)的費用頁解析規則:https://www.okmart.com.tw/alliance_way */
import { cellsAfter, findByText, linesOf, loadHtml } from "../html";
import { parseCashOption, parseMoney } from "../money";
import type { FeeAdapter } from "../types";

const FITOUT = /店舖裝潢[（(]([^，）)]+)/;

export const okmartFeePage: FeeAdapter = (html) => {
  const doc = loadHtml(html);
  const franchiseLabel = findByText(doc, /^\s*加\s*盟\s*金\s*$/);
  const depositLabel = findByText(doc, /^\s*履約擔保\s*$/);
  const investLabel = findByText(doc, /^\s*投資項目\s*$/);
  if (!franchiseLabel || !depositLabel) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟金」「履約擔保」列" } };
  }
  // 第一格是特許加盟,第二格是委託加盟
  const franchiseFee = linesOf(cellsAfter(franchiseLabel)[0] ?? franchiseLabel).join(" ");
  const deposit = linesOf(cellsAfter(depositLabel)[0] ?? depositLabel).join("");
  if (franchiseFee === "" || deposit === "") {
    return { status: "error", error: { code: "PARSE_FAILED", message: "「加盟金」「履約擔保」列沒有特許加盟的內容" } };
  }
  const fitout = investLabel ? FITOUT.exec(linesOf(cellsAfter(investLabel)[0] ?? investLabel).join("\n"))?.[1] : undefined;

  return {
    status: "ok",
    value: {
      fees: {
        franchiseFee: parseMoney(franchiseFee, "once"),
        deposit: parseCashOption(deposit, "once"),
        ...(fitout ? { fitout: parseMoney(fitout, "once") } : {}),
      },
      feeNoteText: null,
    },
  };
};
