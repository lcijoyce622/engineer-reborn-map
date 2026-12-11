/** 美廉社(simplemartretail)的解析規則:https://www.simplemartretail.com/%e9%80%a3%e9%8e%96%e5%8a%a0%e7%9b%9f/%e5%8a%a0%e7%9b%9f%e5%84%aa%e5%8b%a2/ */
import { findByText, findCompanyName, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const simplemartretailAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /^\s*加盟優勢\s*$/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟優勢」區塊" } };
  }
  const lines = linesOf(doc);
  const links = linksOf(doc);
  // 頁面內容是圖片;只收頁尾的公司電話(客服電話是 0800-42-6666 格式,客服信箱不是加盟窗口,都不收)
  const companyPhone = lines.find((line) => line.startsWith("公司電話"));
  const copyright = lines.find((line) => line.includes("版權所有"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: companyPhone ? findPhone(companyPhone) : null,
        line: null,
        email: null,
        formUrl: links.find((l) => /加盟諮詢表/.test(l.text))?.href ?? null,
      },
      hqAddress: null,
      companyName: copyright ? findCompanyName(copyright) : null,
    },
  };
};
