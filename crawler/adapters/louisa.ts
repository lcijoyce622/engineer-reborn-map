/** 路易莎咖啡(louisa)的解析規則:https://www.louisacoffee.co/franchise */
import { findByText, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

// 說明會只有報名表單,頁面沒寫日期,briefings 不收
export const louisaAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /台灣加盟|加盟說明會/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(台灣加盟)" } };
  }
  const links = linksOf(doc);

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: null,
        line: links.find((link) => /^https:\/\/lin\.ee\//.test(link.href))?.href ?? null,
        email: null,
        formUrl: links.find((link) => /Google 表單/.test(link.text))?.href ?? null,
      },
      hqAddress: null,
      companyName: null,
    },
  };
};
