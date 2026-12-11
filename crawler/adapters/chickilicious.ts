/** 大上海香酥雞(chickilicious)的解析規則:https://www.chickiliciousgroup.com.tw/article-affiliate.html */
import { findByText, findEmail, findPhone, linksOf, loadHtml, textOf } from "../html";
import type { BrandAdapter } from "../types";

export const chickiliciousAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟中心/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟中心」選單" } };
  }
  const text = textOf(doc);

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: findPhone(text),
        line: linksOf(doc).find((l) => /^line:\/\/|line\.me|lin\.ee/.test(l.href))?.href ?? null,
        email: findEmail(text),
        formUrl: null,
      },
      hqAddress: null,
      companyName: null,
    },
  };
};
