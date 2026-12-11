/** 洗思特(sisterwash)的解析規則:https://www.sisterwash.com/join.htm */
import { findByText, findEmail, linksOf, loadHtml, textOf } from "../html";
import { parseMoney } from "../money";
import type { BrandAdapter } from "../types";

const ZERO_FRANCHISE_FEE = /免加盟金[，,]\s*就是\s*(\d+\s*元)/;

// 加盟專線是手機號碼,不收
export const sisterwashAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟資訊/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(加盟資訊)" } };
  }
  const text = textOf(doc);
  const franchiseFee = ZERO_FRANCHISE_FEE.exec(text)?.[1];
  const line = linksOf(doc).find((link) => /^https:\/\/line\.me\//.test(link.href));

  return {
    status: "ok",
    value: {
      fees: franchiseFee ? { franchiseFee: parseMoney(franchiseFee, "once") } : {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: line?.href ?? null, email: findEmail(text), formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
