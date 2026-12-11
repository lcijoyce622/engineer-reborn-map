/** 可不可熟成紅茶(kebuke)的解析規則:https://kebuke.com/franchise/domestic/ */
import { findByText, findEmail, findPhone, linksOf, loadHtml, textOf } from "../html";
import type { BrandAdapter } from "../types";

export const kebukeAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /^\s*台灣加盟\s*$/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「台灣加盟」區塊" } };
  }
  const text = textOf(doc);
  const line = linksOf(doc).find((link) => /^https:\/\/lin\.ee\//.test(link.href));

  // 費用、說明會頁面上沒有(要填表才看得到);電話、email、LINE 在頁尾
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: findPhone(text), line: line?.href ?? null, email: findEmail(text), formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
