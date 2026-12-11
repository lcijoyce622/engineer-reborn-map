/** city-wash(citywash)的解析規則:https://www.city-wash.com/ */
import { findByText, findCompanyName, findEmail, findPhone, loadHtml, textOf } from "../html";
import type { BrandAdapter } from "../types";

// 官網寫「免加盟金」:金額就是 0 元;parseMoney 看不懂「免」,這裡直接寫 0
const FREE_FRANCHISE_FEE = /免(?:收)?加盟金/;

export const citywashAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(加盟)" } };
  }
  const text = textOf(doc);

  return {
    status: "ok",
    value: {
      fees: FREE_FRANCHISE_FEE.test(text) ? { franchiseFee: { raw: "免加盟金", min: 0, max: 0, period: "once" } } : {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: findPhone(text), line: null, email: findEmail(text), formUrl: null },
      hqAddress: null,
      companyName: findCompanyName(text),
    },
  };
};
