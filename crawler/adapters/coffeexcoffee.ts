/** 咖啡平方(coffeexcoffee)的解析規則:https://www.coffeexcoffee.com.tw/paper/other_page.php?id=13985 */
import { findAddress, findByText, findEmail, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

// 方案價格(Lite／Plus／Pro)沒寫是加盟金還是總投資,不收;手機不收
export const coffeexcoffeeAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /總部資訊/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「總部資訊」區塊" } };
  }
  const lines = linesOf(doc);
  const emailLine = lines.find((l) => /^信箱[:：]/.test(l));
  const addressLine = lines.find((l) => /^地址[:：]/.test(l));
  const line = linksOf(doc).find((link) => /line\.me|lin\.ee/.test(link.href));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: line?.href ?? null, email: emailLine ? findEmail(emailLine) : null, formUrl: null },
      hqAddress: addressLine ? findAddress(addressLine) : null,
      companyName: null,
    },
  };
};
