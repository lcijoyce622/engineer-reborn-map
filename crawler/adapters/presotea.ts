/** 鮮茶道(presotea)的解析規則:https://www.presotea.com/franchise */
import { findAddress, findByText, findPhone, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const presoteaAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /^\s*加盟條件一\s*$/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟條件」區塊" } };
  }
  const lines = linesOf(doc);
  const address = lines.find((l) => l.startsWith("地址"));
  const phone = lines.find((l) => l.startsWith("加盟專線"));

  // email 被網站加密(要執行 JavaScript 才看得到),不收
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: phone ? findPhone(phone) : null, line: null, email: null, formUrl: null },
      hqAddress: address ? findAddress(address.replace(/^地址/, "")) : null,
      companyName: null,
    },
  };
};
