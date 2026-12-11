/** 包囍饅頭(baoximantou)的解析規則:https://baoximantou.club/franchise */
import { findByText, findCompanyName, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const baoximantouAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟合作/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(加盟合作)" } };
  }
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: null, formUrl: null },
      hqAddress: null,
      companyName: findCompanyName(linesOf(doc).find((l) => l.endsWith("有限公司")) ?? ""),
    },
  };
};
