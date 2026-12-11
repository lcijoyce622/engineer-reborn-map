/** 歐浮找餐(oopsfoody)的解析規則:https://www.oopsfoody.com/paper/other_page.php?id=5509 */
import { findAddress, findByText, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const oopsfoodyAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /Franchise Plan/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「Franchise Plan」區塊" } };
  }
  const links = linksOf(doc);
  const tel = links.find((link) => link.href.startsWith("tel:"));
  const mail = links.find((link) => link.href.startsWith("mailto:"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: tel ? findPhone(tel.href.slice("tel:".length)) : null,
        line: links.find((link) => /^https:\/\/page\.line\.me\//.test(link.href))?.href ?? null,
        email: mail ? findEmail(mail.href) : null,
        formUrl: links.find((link) => link.text === "加盟表單")?.href ?? null,
      },
      // 頁尾的地址
      hqAddress: linesOf(doc).find((line) => findAddress(line) === line) ?? null,
      companyName: null,
    },
  };
};
