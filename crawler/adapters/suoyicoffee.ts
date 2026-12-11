/** 所以咖啡(suoyicoffee)的解析規則:https://suoyicoffee.com/franchise.html */
import { findByText, findEmail, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const suoyicoffeeAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /^\s*FRANCHISE PARTNER\s*$/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(FRANCHISE PARTNER)" } };
  }
  const lines = linesOf(doc);
  const links = linksOf(doc);

  // 官網寫「免月費・0 權利金」:金額就是 0 元;parseMoney 看不懂「免」,這裡直接寫 0
  const royalty = /免月費・0 權利金/.exec(lines.join("\n"))?.[0];

  // 加盟專線是手機號碼,不收
  return {
    status: "ok",
    value: {
      fees: royalty ? { royalty: { raw: royalty, min: 0, max: 0, period: "monthly" } } : {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: null,
        line: links.find((l) => /^https:\/\/line\.me\//.test(l.href))?.href ?? null,
        email: findEmail(lines.join("\n")),
        formUrl: null,
      },
      hqAddress: null,
      companyName: null,
    },
  };
};
