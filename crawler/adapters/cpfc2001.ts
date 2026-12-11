/** 昌平炸雞(cpfc2001)的解析規則:https://cpfc2001.com/join-franchise.html */
import { findByText, linesOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { MoneyValue } from "@/lib/brands/types";
import type { AdapterOutput, BrandAdapter } from "../types";

/** 「18萬9千」這種寫法 parseMoney 看不懂,這裡換算成元 */
function wanQian(raw: string): MoneyValue | null {
  const match = /(\d+)\s*萬\s*(\d+)\s*千/.exec(raw);
  if (!match) return null;
  const yuan = Number(match[1]) * 10000 + Number(match[2]) * 1000;
  return { raw, min: yuan, max: yuan, period: "once" };
}

/** 「<標籤><金額>」的一行,回金額那段 */
function amountAfter(lines: string[], label: string): string | null {
  const line = lines.find((l) => l.startsWith(label));
  return line ? line.slice(label.length).trim() : null;
}

export const cpfc2001Adapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟介紹/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟介紹」區塊" } };
  }
  const lines = linesOf(doc);

  // 店面式「準備中」,只有餐車式的金額;加盟金和權利金合在同一行,原文照抄
  const fees: AdapterOutput["fees"] = {};
  const franchiseLine = lines.find((l) => l.startsWith("權利金與加盟金"));
  if (franchiseLine) {
    fees.franchiseFee = wanQian(franchiseLine) ?? parseMoney(franchiseLine, "once");
  }
  const deposit = amountAfter(lines, "履約保證金");
  if (deposit) fees.deposit = parseMoney(deposit, "once");
  const fitout = amountAfter(lines, "生財設備與生財器具");
  if (fitout) fees.fitout = parseMoney(fitout, "once");
  const total = amountAfter(lines, "總金額");
  if (total) fees.totalInvestment = parseMoney(total.split(/\s/)[0], "once");

  // 加盟專線是手機號碼;頁尾只有「總店位置」(門市地址),都不收
  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: null, formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
