/** 龜記茗品(guiji-group)的解析規則:https://guiji-group.com/join-us */
import { findByText, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const guijiGroupAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟或代理詢問|台灣加盟/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(台灣加盟)" } };
  }
  const line = linksOf(doc).find((l) => /^https:\/\/page\.line\.me\//.test(l.href));

  // 加盟表單是頁面內的表單,沒有網址
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: line?.href ?? null, email: null, formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
