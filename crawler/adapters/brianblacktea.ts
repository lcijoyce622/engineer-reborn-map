/** 布萊恩紅茶(brianblacktea)的解析規則:https://www.brianblacktea.com.tw/profile4-tchinese.html */
import { findByText, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const brianblackteaAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟說明會/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟說明會」區塊" } };
  }
  const lines = linesOf(doc);
  const mail = lines.find((l) => l.startsWith("台灣加盟mail"));
  const form = linksOf(doc).find((l) => l.text.includes("填寫聯絡資料表格"));

  // 電話都是手機號碼不收;地址是專賣店的,不收
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: findPhone(lines.find((l) => l.startsWith("加盟電話")) ?? ""), line: null, email: mail ? findEmail(mail) : null, formUrl: form?.href ?? null },
      hqAddress: null,
      companyName: null,
    },
  };
};
