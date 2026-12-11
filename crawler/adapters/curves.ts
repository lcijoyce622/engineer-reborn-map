/** Curves可爾姿(curves)的解析規則:https://www.curves.com.tw/join */
import { findByText, findPhone, linksOf, loadHtml, textOf } from "../html";
import type { BrandAdapter } from "../types";

const LINE_URL = /^https:\/\/(?:lin\.ee|line\.me|page\.line\.me)\//;

export const curvesAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /洽詢加盟專線/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(洽詢加盟專線)" } };
  }
  const line = linksOf(doc).find((link) => LINE_URL.test(link.href));

  // email 被網站加密成 [email protected],讀不到,不收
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
