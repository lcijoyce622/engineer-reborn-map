/** 壹品香扁食(onewonton)的解析規則:https://www.onewonton.com/加盟專區 */
import { findByText, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const onewontonAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /立即洽詢加盟/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(立即洽詢加盟)" } };
  }
  const form = linksOf(doc).find((link) => /立即洽詢加盟/.test(link.text));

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
