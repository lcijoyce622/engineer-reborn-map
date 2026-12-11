/** 丸作食茶(onezotea)的解析規則:https://www.onezotea.com/franchise.html */
import { findByText, findEmail, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const onezoteaAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟丸作食茶/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟丸作食茶」區塊" } };
  }
  const links = linksOf(doc);
  const mail = links.find((l) => l.href.startsWith("mailto:"));

  // 總部專線寫成 +886 國際格式,地址只出現在地圖連結裡,都不收
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: mail ? findEmail(mail.href) : null, formUrl: links.find((l) => l.text === "加盟諮詢")?.href ?? null },
      hqAddress: null,
      companyName: null,
    },
  };
};
