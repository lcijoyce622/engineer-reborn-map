/** 大苑子(dayungs)的解析規則:https://www.dayungs.com/home/procedure/ */
import { findByText, findPhone, linesOf, linksOf, loadHtml, textOf } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

export const dayungsAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟創業準備金/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟創業準備金」區塊" } };
  }
  const lines = linesOf(doc);
  const links = linksOf(doc);
  const capture = (pattern: RegExp): RegExpExecArray | null => {
    for (const line of lines) {
      const m = pattern.exec(line);
      if (m) return m;
    }
    return null;
  };

  const fees: AdapterOutput["fees"] = {};
  const franchiseFee = capture(/加盟金[：:]\s*(.+)$/);
  if (franchiseFee) fees.franchiseFee = parseMoney(franchiseFee[1], "once");
  const deposit = capture(/履約保證金[：:]\s*(.+?)。?$/);
  if (deposit) fees.deposit = parseMoney(deposit[1], "once");
  // 設備器具和裝潢工程分兩行寫,合成一個原文;金額看不懂時只保留原文
  const fitout = [capture(/(設備器具)[：:]\s*(.+)$/), capture(/(裝潢工程[^：:]*)[：:]\s*(.+)$/)]
    .filter((m): m is RegExpExecArray => m !== null)
    .map((m) => `${m[1]}${m[2]}`);
  if (fitout.length > 0) fees.fitout = parseMoney(fitout.join(";"), "once");
  const total = capture(/共需付\s*(.+?)。?$/);
  if (total) fees.totalInvestment = parseMoney(total[1], "once");

  const area = capture(/(\d+(?:\.\d+)?)\s*坪以上/);
  const hotline = findByText(doc, /客服電話/);

  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: area ? { min: Number(area[1]), max: null } : null,
      briefings: [],
      contacts: {
        phone: hotline ? findPhone(textOf(hotline)) : null,
        line: links.find((l) => /line\.me/.test(l.href))?.href ?? null,
        email: null,
        formUrl: links.find((l) => /加盟表單-台灣/.test(l.text))?.href ?? null,
      },
      hqAddress: null,
      companyName: null,
    },
  };
};
