/** 売鍋(myhotpot)的解析規則:https://www.myhotpot.com.tw/加盟創業/ */
import { findAddress, findByText, findCompanyName, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

// 頁面內容是圖片,只有頁尾有文字;客服專線不是加盟專線、加盟專線是手機號碼,電話不收
export const myhotpotAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟創業/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟創業」選單" } };
  }
  const lines = linesOf(doc);
  const addressLine = lines.find((l) => /^地址[:：]/.test(l));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: null, formUrl: null },
      hqAddress: addressLine ? findAddress(addressLine) : null,
      companyName: findCompanyName(lines.find((l) => l.includes("有限公司")) ?? ""),
    },
  };
};
