/** OK mart(okmart)的解析規則:https://www.okmart.com.tw/alliance_system */
import { findAddress, findByText, findCompanyName, loadHtml, textOf } from "../html";
import type { BrandAdapter } from "../types";

export const okmartAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟說明會/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟說明會」選單" } };
  }
  const text = textOf(doc);
  const addressAt = text.indexOf("公司地址");
  // 「本網站之智慧財產權及著作權為○○股份有限公司 所有」:只在「著作權為」後面找公司名
  const owner = /著作權為(.+)$/.exec(text);

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: null, formUrl: null },
      hqAddress: addressAt === -1 ? null : findAddress(text.slice(addressAt)),
      companyName: owner ? findCompanyName(owner[1]) : null,
    },
  };
};
