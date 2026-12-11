/** 全紅古早味紅茶(all-red)的解析規則:https://www.all-red.com.tw/%E5%8A%A0%E7%9B%9F%E5%B0%88%E5%8D%80/ */
import { findByText, findCompanyName, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const allRedAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /【加盟流程】/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「【加盟流程】」區塊" } };
  }
  const companyLine = linesOf(doc).find((line) => line.includes("有限公司"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: null, formUrl: null },
      hqAddress: null,
      companyName: companyLine ? findCompanyName(companyLine) : null,
    },
  };
};
