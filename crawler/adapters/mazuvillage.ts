/** 中壢馬祖新村(mazuvillage)的解析規則:https://www.mazuvillage.com/franchise/ */
import { findByText, findPhone, linksOf, loadHtml, textOf } from "../html";
import type { BrandAdapter } from "../types";

const LINE_URL = /^https:\/\/(?:lin\.ee|line\.me|page\.line\.me)\//;

export const mazuvillageAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /歡迎填寫以下表單/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到合作邀約表單說明" } };
  }
  const line = linksOf(doc).find((link) => LINE_URL.test(link.href));

  // 表單直接寫在頁面內,沒有表單網址
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: findPhone(textOf(doc)), line: line?.href ?? null, email: null, formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
