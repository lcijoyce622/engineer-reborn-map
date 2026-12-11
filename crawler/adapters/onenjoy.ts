/** 萬佳鄉(onenjoy)的解析規則:https://onenjoy.com.tw/franchisee-join-us-enquiry */
import { findAddress, findByText, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const onenjoyAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟優勢/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟優勢」區塊" } };
  }
  const lines = linesOf(doc);
  const links = linksOf(doc);
  const phoneLine = lines.find((line) => line.startsWith("加盟專線"));
  const mail = links.find((link) => link.href.startsWith("mailto:"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: phoneLine ? findPhone(phoneLine) : null,
        line: null,
        email: mail ? findEmail(mail.href) : null,
        formUrl: links.find((link) => link.text === "加盟表單" || link.text === "填寫表單")?.href ?? null,
      },
      // 頁尾的地址
      hqAddress: lines.find((line) => findAddress(line) === line) ?? null,
      companyName: null,
    },
  };
};
