/** 桶江軍(桶一天下)(tianshia)的解析規則:https://tianshia.com.tw/join/ */
import { findByText, findEmail, linesOf, linksOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

// 加盟專線是手機號碼,不收
export const tianshiaAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /創業資金/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「創業資金」區塊" } };
  }
  const text = linesOf(doc).join("\n");

  const fees: AdapterOutput["fees"] = {};
  const total = /創業資金\s*(\d+(?:\.\d+)?\s*萬)/.exec(text);
  if (total) fees.totalInvestment = parseMoney(total[1], "once");

  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: null,
        line: linksOf(doc).find((l) => /^https:\/\/line\.me\//.test(l.href))?.href ?? null,
        email: findEmail(text),
        formUrl: null,
      },
      hqAddress: null,
      companyName: null,
    },
  };
};
