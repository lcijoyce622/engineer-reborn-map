/** CAN'T HELP(元沏國際)(canthelp)的解析規則:https://www.canthelp.com.tw/franchise/ */
import { findAddress, findByText, findCompanyName, findEmail, findPhone, linksOf, loadHtml, textOf } from "../html";
import type { BrandAdapter } from "../types";

const LINE_URL = /^https:\/\/(?:lin\.ee|line\.me|page\.line\.me)\//;

export const canthelpAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /單店加盟資訊/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「單店加盟資訊」區塊" } };
  }
  const text = textOf(doc);
  const line = linksOf(doc).find((link) => LINE_URL.test(link.href));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: findPhone(text), line: line?.href ?? null, email: findEmail(text), formUrl: null },
      hqAddress: findAddress(text),
      companyName: findCompanyName(text),
    },
  };
};
