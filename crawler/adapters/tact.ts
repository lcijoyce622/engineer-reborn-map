/** 台灣拓人個別指導(tact)的解析規則:https://www.tact.com.tw/franchise/ */
import { findAddress, findByText, findCompanyName, findPhone, linesOf, linksOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

/** 試算表裡「<標籤> … <金額>」:標籤那行之後第一個純數字的行 */
function amountAfter(lines: string[], label: RegExp): string | null {
  const start = lines.findIndex((l) => label.test(l));
  if (start === -1) return null;
  for (const line of lines.slice(start + 1, start + 6)) {
    const m = /^[＋+]?\s*(\d[\d,]*)$/.exec(line);
    if (m) return m[1];
  }
  return null;
}

export const tactAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟準備資金試算/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟準備資金試算」區塊" } };
  }
  const lines = linesOf(doc);

  // 建議準備資金會隨試算的坪數改變,不收;只收固定金額的兩項
  const fees: AdapterOutput["fees"] = {};
  const franchiseFee = amountAfter(lines, /^開校加盟費用/);
  if (franchiseFee) fees.franchiseFee = parseMoney(franchiseFee, "once");
  const deposit = amountAfter(lines, /^加盟保證金/);
  if (deposit) fees.deposit = parseMoney(deposit, "once");

  // 頁尾一行寫完電話、傳真、地址
  const footer = lines.find((l) => findPhone(l) !== null && findAddress(l) !== null) ?? "";
  const line = linksOf(doc).find((link) => /line\.me/.test(link.href));

  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: findPhone(footer), line: line?.href ?? null, email: null, formUrl: null },
      hqAddress: findAddress(footer),
      companyName: findCompanyName(lines.find((l) => l.includes("Copyright")) ?? ""),
    },
  };
};
