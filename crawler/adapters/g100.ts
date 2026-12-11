/** 雞百分(g100)的解析規則:https://www.g100.com.tw/zh-tw/franchise */
import { findAddress, findByText, findCompanyName, findPhone, linesOf, linksOf, loadHtml, textOf } from "../html";
import type { BrandAdapter } from "../types";

export const g100Adapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  const hotline = findByText(doc, /加盟專線/);
  if (!hotline) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟專線」區塊" } };
  }
  const addressLine = linesOf(doc).find((line) => /^地址[：:]/.test(line));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: findPhone(textOf(hotline)),
        line: linksOf(doc).find((l) => /line\.me|lin\.ee/.test(l.href))?.href ?? null,
        email: null,
        formUrl: null,
      },
      // 地址前面有郵遞區號(110),先去掉
      hqAddress: addressLine ? findAddress(addressLine.replace(/^地址[：:]\s*\d*/, "")) : null,
      companyName: findCompanyName(textOf(doc)),
    },
  };
};
