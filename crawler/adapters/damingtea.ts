/** 大茗本位製茶堂(damingtea)的解析規則:https://www.damingtea.com.tw/franchise/qualifications/ */
import { findByText, findEmail, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const damingteaAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟資格/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟資格」區塊" } };
  }
  const mail = linksOf(doc).find((l) => l.href.startsWith("mailto:"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: mail ? findEmail(mail.href) : null, formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
