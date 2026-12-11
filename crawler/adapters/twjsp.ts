/** 呷尚寶(twjsp)的解析規則:https://www.twjsp.com.tw/franchise */
import { findAddress, findByText, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const twjspAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟創業諮詢/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟創業諮詢」區塊" } };
  }
  const lines = linesOf(doc);
  const links = linksOf(doc);
  const phoneLine = lines.find((line) => line.startsWith("創業輔導專線"));
  const addressLine = lines.find((line) => line.startsWith("總部地址"));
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
        // 「我要加盟」連到放諮詢表單的加盟頁
        formUrl: links.find((link) => link.text === "我要加盟")?.href ?? null,
      },
      hqAddress: addressLine ? findAddress(addressLine) : null,
      companyName: null,
    },
  };
};
