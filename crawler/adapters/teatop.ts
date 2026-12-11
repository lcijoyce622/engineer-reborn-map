/** TEA TOP 第一味(teatop)的解析規則:https://www.teatop.com.tw/franchise/ */
import { findAddress, findByText, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const teatopAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /^\s*加盟資格\s*$/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟資格」區塊" } };
  }
  const lines = linesOf(doc);
  const address = lines.find((l) => l.startsWith("Address"));
  const phone = lines.find((l) => l.includes("加盟專線"));
  const form = linksOf(doc).find((link) => /填寫加盟表單/.test(link.text));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: phone ? findPhone(phone) : null, line: null, email: null, formUrl: form?.href ?? null },
      hqAddress: address ? findAddress(address.replace(/^Address/, "")) : null,
      companyName: null,
    },
  };
};
