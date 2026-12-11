/** KX Pilates(kxpilates)的解析規則:https://kxpilates.com.tw/contact.html */
import { findByText, findEmail, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const kxpilatesAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟／合作提案/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(加盟／合作提案)" } };
  }
  const mail = linesOf(doc).find((line) => /加盟／合作提案/.test(line));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: mail ? findEmail(mail) : null, formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
