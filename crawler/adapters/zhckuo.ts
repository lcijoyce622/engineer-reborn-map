/** 正好吃郭鹽酥雞(zhckuo)的解析規則:https://www.zhckuo.com/news/index.php?group_id=8535 */
import { findAddress, findByText, findEmail, linesOf, linksOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

const FREE = { min: 0, max: 0 } as const;

export const zhckuoAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟創業金/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟創業金」區塊" } };
  }
  const lines = linesOf(doc);
  const text = lines.join("\n");

  const fees: AdapterOutput["fees"] = {};
  if (text.includes("免權利金")) fees.royalty = { raw: "免權利金", ...FREE, period: "monthly" };
  if (text.includes("免保證金")) fees.deposit = { raw: "免保證金", ...FREE, period: "once" };
  // 兩種店型(攤車型、店鋪型)各有一組,取第一組(攤車型)的創業金和坪數
  const labelIndex = lines.indexOf("加盟創業金");
  const total = labelIndex === -1 ? null : /^([\d,]+\s*元)/.exec(lines[labelIndex + 1] ?? "");
  if (total) fees.totalInvestment = parseMoney(total[1], "once");
  const area = /最少\s*(\d+(?:\.\d+)?)\s*坪/.exec(text);

  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: area ? { min: Number(area[1]), max: null } : null,
      briefings: [],
      // 加盟專線是手機號碼,不收
      contacts: {
        phone: null,
        line: null,
        email: findEmail(text),
        formUrl: linksOf(doc).find((l) => l.text === "加盟諮詢")?.href ?? null,
      },
      hqAddress: lines.find((line) => findAddress(line) === line) ?? null,
      companyName: null,
    },
  };
};
