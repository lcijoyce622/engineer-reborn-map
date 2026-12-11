/** 起家雞 Cheogajip(cheogajip)的解析規則:https://www.cheogajip.com.tw/franchisee/ */
import { findByText, findCompanyName, linksOf, loadHtml, textOf } from "../html";
import type { BrandAdapter } from "../types";

export const cheogajipAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /^\s*加盟介紹\s*$/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟介紹」標題" } };
  }
  const links = linksOf(doc);
  const line = links.find((link) => /^https:\/\/line\.me\//.test(link.href));
  const form = links.find((link) => /^\s*我要加盟\s*$/.test(link.text));
  // 公司名只在網頁標題(「…│好味食飲股份有限公司」)
  const title = findByText(doc, /有限公司/);

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: line?.href ?? null, email: null, formUrl: form?.href ?? null },
      hqAddress: null,
      companyName: title ? findCompanyName(textOf(title)) : null,
    },
  };
};
