/** 南台灣土魠魚羹(nantaiwan)的解析規則:https://nantaiwan.com.tw/join/ */
import { findAddress, findByText, findCompanyName, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { AdapterOutput, BrandAdapter } from "../types";

export const nantaiwanAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟條件/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(加盟條件)" } };
  }
  const lines = linesOf(doc);
  const text = lines.join("\n");
  const links = linksOf(doc);

  // 官網寫「免保證金」「免權利金」:金額就是 0 元;「46.8 萬」只寫「專案價」沒說是哪項費用,不收
  const fees: AdapterOutput["fees"] = {};
  if (/免保證金/.test(text)) fees.deposit = { raw: "免保證金", min: 0, max: 0, period: "once" };
  if (/免權利金/.test(text)) fees.royalty = { raw: "免權利金", min: 0, max: 0, period: "monthly" };

  const phone = lines.find((line) => /^連絡電話[:：]/.test(line));
  const company = lines.find((line) => line.includes("有限公司"));

  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: phone ? findPhone(phone) : null,
        line: links.find((link) => /line\.me|lin\.ee/.test(link.href))?.href ?? null,
        email: findEmail(text),
        formUrl: links.find((link) => /加盟說明會報名/.test(link.text))?.href ?? null,
      },
      hqAddress: lines.find((line) => findAddress(line) === line) ?? null,
      companyName: company ? findCompanyName(company) : null,
    },
  };
};
