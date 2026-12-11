/** cama café(cama)的解析規則:https://www.camacafe.com/Franchise/6 */
import { findByText, findCompanyName, findEmail, findPhone, linksOf, loadHtml, textOf } from "../html";
import type { BrandAdapter } from "../types";

export const camaAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟專區/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(加盟專區)" } };
  }
  const text = textOf(doc);
  const links = linksOf(doc);

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: findPhone(text),
        line: links.find((link) => /^https:\/\/line\.me\//.test(link.href))?.href ?? null,
        email: findEmail(text),
        formUrl: links.find((link) => /^https:\/\/docs\.google\.com\/forms\//.test(link.href))?.href ?? null,
      },
      hqAddress: null,
      companyName: findCompanyName(text),
    },
  };
};
