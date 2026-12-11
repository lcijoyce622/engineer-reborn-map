/** 二鍋頭東山鴨頭(erguoto)的解析規則:https://www.erguoto-duck.com/ */
import { findByText, findEmail, loadHtml, textOf } from "../html";
import type { BrandAdapter } from "../types";

// 官網只留手機號碼(電話、LINE 帳號都是手機號碼),不收;只收 email
export const erguotoAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /美食加盟|滷味加盟/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(美食加盟)" } };
  }
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: findEmail(textOf(doc)), formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
