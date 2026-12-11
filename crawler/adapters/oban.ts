/** 大判燒(oban)的解析規則:https://www.oban.com.tw/service/a1 */
import { findAddress, findByText, findEmail, findPhone, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const obanAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /^\s*加盟創業\s*$/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟創業」標題" } };
  }
  const lines = linesOf(doc);
  // 加盟內容是圖片;只收頁尾 CONTACTS 區的電話、信箱、地址
  const contactStart = lines.indexOf("CONTACTS");
  const contact = contactStart === -1 ? [] : lines.slice(contactStart + 1, contactStart + 5);
  const text = contact.join("\n");
  const addressLine = contact.find((line) => line.startsWith("地址"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: findPhone(text), line: null, email: findEmail(text), formUrl: null },
      hqAddress: addressLine ? findAddress(addressLine) : null,
      companyName: null,
    },
  };
};
