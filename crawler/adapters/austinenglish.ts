/** 奧斯汀美語(austinenglish)的解析規則:https://austinenglish.com.tw/franchise/ */
import { findAddress, findByText, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

// 加盟說明會預約表單在頁面內,沒有網址也沒有場次;頁尾是總部專線和總部地址
export const austinenglishAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /十大加盟致勝關鍵/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「十大加盟致勝關鍵」區塊" } };
  }
  const lines = linesOf(doc);
  const hqPhone = lines.find((l) => l.startsWith("總部專線"));
  const address = lines.map((l) => findAddress(l)).find((a) => a !== null);
  const line = linksOf(doc).find((link) => /line\.me|lin\.ee/.test(link.href));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: hqPhone ? findPhone(hqPhone) : null, line: line?.href ?? null, email: null, formUrl: null },
      hqAddress: address ?? null,
      companyName: null,
    },
  };
};
