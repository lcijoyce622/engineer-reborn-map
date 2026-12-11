/** 德克士 Dicos(dicos)的解析規則:https://www.dicos.com.tw/autopage/3/apply-dicos-franchise */
import { findByText, findCompanyName, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const dicosAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /^\s*我要加盟\s*$/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「我要加盟」標題" } };
  }
  const company = linesOf(doc).find((l) => l.includes("有限公司"));

  // 加盟內容都是圖片,只有頁尾寫了公司名
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: null, formUrl: null },
      hqAddress: null,
      companyName: company ? findCompanyName(company) : null,
    },
  };
};
