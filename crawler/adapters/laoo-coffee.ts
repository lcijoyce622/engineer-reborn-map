/** 老窩咖啡(laoo-coffee)的解析規則:https://laoo-coffee.com.tw/franchise/ */
import { findAddress, findByText, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const laooCoffeeAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /^\s*加盟老窩\s*$/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟老窩」標題" } };
  }
  const lines = linesOf(doc);
  const contactStart = lines.indexOf("聯絡我們");
  const text = contactStart === -1 ? "" : lines.slice(contactStart + 1).join("\n");
  const form = linksOf(doc).find((l) => /點我加入老窩/.test(l.text));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: findPhone(text), line: null, email: findEmail(text), formUrl: form?.href ?? null },
      hqAddress: findAddress(text),
      companyName: null,
    },
  };
};
