/** 拉亞漢堡(laya)的解析規則:https://www.laya.com.tw/join/ */
import { findByText, findCompanyName, findEmail, findPhone, labelValue, linksOf, loadHtml, textOf } from "../html";
import type { BrandAdapter } from "../types";

export const layaAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟專線|加盟介紹/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(加盟專線)" } };
  }
  const text = textOf(doc);
  const links = linksOf(doc);

  // 頁尾還有總機,只收「加盟專線」那一支
  const phoneText = labelValue(text, /加盟專線/);
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: phoneText ? findPhone(phoneText) : null,
        line: links.find((link) => /^https:\/\/lin\.ee\//.test(link.href))?.href ?? null,
        email: findEmail(text),
        formUrl: links.find((link) => /索取加盟計畫/.test(link.text))?.href ?? null,
      },
      hqAddress: null,
      companyName: findCompanyName(text),
    },
  };
};
