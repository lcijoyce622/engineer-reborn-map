/** 三顧茅廬(3good)的解析規則:https://www.3good.org.tw/franchise */
import { findByText, findPhone, linksOf, loadHtml, textOf } from "../html";
import type { BrandAdapter } from "../types";

// email 被網站編碼成 [email protected],讀不到,不收
export const brand3goodAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /想了解更多加盟資訊/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟諮詢區塊(想了解更多加盟資訊)" } };
  }
  const line = linksOf(doc).find((l) => /創業輔導/.test(l.text) && /^https:\/\/line\.me\//.test(l.href));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: findPhone(textOf(doc)), line: line?.href ?? null, email: null, formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
