/** 泰愛餡(taijaiochin)的解析規則:https://www.taijaiochin.com/paper/other_select_index.php?title_id=8028&group_id=635 */
import { findAddress, findByText, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

export const taijaiochinAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /餐車加盟/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(餐車加盟)" } };
  }
  const lines = linesOf(doc);
  const links = linksOf(doc);

  // 餐車有基本款、進階款,門市另計;取第一個(基本款)的費用,不自己加總
  const fees: AdapterOutput["fees"] = {};
  const cost = /^餐車、器具\s*(.+?)\s*\+\s*加盟金\s*(.+)$/.exec(lines.find((l) => /^餐車、器具.+\+\s*加盟金/.test(l)) ?? "");
  if (cost) {
    fees.fitout = parseMoney(cost[1], "once");
    fees.franchiseFee = parseMoney(cost[2], "once");
  }
  const total = /^總費用\s*(.+)$/.exec(lines.find((l) => l.startsWith("總費用")) ?? "");
  if (total) fees.totalInvestment = parseMoney(total[1], "once");

  const hotline = lines.find((l) => /^0800[-\d]+$/.test(l));
  const line = links.find((link) => /line\.me\//.test(link.href));
  const form = links.find((link) => link.text === "加盟表單");

  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: hotline ? findPhone(hotline) : null,
        line: line?.href ?? null,
        email: findEmail(lines.find((l) => l.includes("@")) ?? ""),
        formUrl: form?.href ?? null,
      },
      hqAddress: lines.map((l) => findAddress(l)).find((a, i) => a !== null && a === lines[i]) ?? null,
      companyName: null,
    },
  };
};
