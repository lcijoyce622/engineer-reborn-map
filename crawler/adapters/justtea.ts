/** 茶自點(justtea)的解析規則:https://www.justtea.com.tw/franchise */
import { findAddress, findByText, findCompanyName, findPhone, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const justteaAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟專線/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(加盟專線)" } };
  }
  const lines = linesOf(doc);
  // 頁尾一行:加盟專線、傳真、地址
  const footer = lines.find((line) => /^加盟專線/.test(line));
  const company = lines.find((line) => line.includes("有限公司"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: footer ? findPhone(footer) : null, line: null, email: null, formUrl: null },
      hqAddress: footer ? findAddress(footer.slice(footer.indexOf("地址") + 2)) : null,
      companyName: company ? findCompanyName(company) : null,
    },
  };
};
