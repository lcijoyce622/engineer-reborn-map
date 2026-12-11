/** 蘋果雞鹹酥雞(applefriedchicken)的解析規則:https://www.applefriedchicken.com/ */
import { findByText, linesOf, linksOf, loadHtml } from "../html";
import type { AdapterOutput, BrandAdapter } from "../types";

export const applefriedchickenAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟方案/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟方案」區塊" } };
  }
  const text = linesOf(doc).join("\n");

  // 官網寫「免保證金、免權利金」:金額就是 0 元;parseMoney 看不懂「免」,這裡直接寫 0
  const fees: AdapterOutput["fees"] = {};
  if (/免保證金/.test(text)) fees.deposit = { raw: "免保證金", min: 0, max: 0, period: "once" };
  if (/免權利金/.test(text)) fees.royalty = { raw: "免權利金", min: 0, max: 0, period: "monthly" };
  const line = linksOf(doc).find((link) => /^https:\/\/line\.me\//.test(link.href));

  // 頁尾地址是三民總店(門市),不收
  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: line?.href ?? null, email: null, formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
