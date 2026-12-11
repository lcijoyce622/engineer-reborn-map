/** 弘爺漢堡(hongya)的解析規則:https://www.hongya88.com.tw/TW/Join/Join */
import { findByText, findCompanyName, findPhone, linksOf, loadHtml, textOf } from "../html";
import type { BrandAdapter } from "../types";

export const hongyaAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟申請|線上加盟/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(線上加盟)" } };
  }
  const text = textOf(doc);
  const form = linksOf(doc).find((link) => /線上加盟|加盟申請/.test(link.text));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: findPhone(text), line: null, email: null, formUrl: form?.href ?? null },
      hqAddress: null,
      companyName: findCompanyName(text),
    },
  };
};
