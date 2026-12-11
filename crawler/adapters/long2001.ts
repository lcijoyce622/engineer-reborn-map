/** 龍鹽酥雞(long2001)的解析規則:https://long2001.com/%E5%8A%A0%E7%9B%9F%E5%89%B5%E6%A5%AD/ */
import { findByText, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const long2001Adapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /立即填寫加盟表單/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「立即填寫加盟表單」區塊" } };
  }

  // 加盟窗口都是手機號碼,不收;頁面上的公司資料區塊是隱藏的,不收
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: null,
        line: null,
        email: null,
        formUrl: linksOf(doc).find((l) => /^https:\/\/forms\.gle\//.test(l.href))?.href ?? null,
      },
      hqAddress: null,
      companyName: null,
    },
  };
};
