/** Just Cuts(justcuts)的解析規則:https://franchising.justcuts.tw/ */
import { findByText, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const justcutsAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /台灣加盟經銷/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(台灣加盟經銷)" } };
  }
  const form = linksOf(doc).find((link) => /現在詢問/.test(link.text));

  // 頁面上的開店成本是澳幣、門市在澳洲,不收
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: null, formUrl: form?.href ?? null },
      hqAddress: null,
      companyName: null,
    },
  };
};
