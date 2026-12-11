/** 西雅圖極品咖啡(barista)的解析規則:https://www.barista.com.tw/Home/Join */
import { findByText, findPhone, linesOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

export const baristaAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟費用/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟費用」區塊" } };
  }
  const lines = linesOf(doc);
  const capture = (pattern: RegExp): string | null => {
    for (const line of lines) {
      const m = pattern.exec(line);
      if (m) return m[1];
    }
    return null;
  };

  // 官網寫「加盟權利金」,又在下一行說「加盟金 30 萬、保證金也 30 萬」:這個一次性的錢就是加盟金
  const fees: AdapterOutput["fees"] = {};
  const franchiseFee = capture(/加盟權利金[：:]\s*(.+?)。?$/);
  if (franchiseFee) fees.franchiseFee = parseMoney(franchiseFee, "once");
  const deposit = capture(/加盟保證金[：:]\s*(.+?)。?$/);
  if (deposit) fees.deposit = parseMoney(deposit, "once");
  const hotline = lines.find((line) => line.startsWith("洽詢專線"));

  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: hotline ? findPhone(hotline) : null, line: null, email: null, formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
