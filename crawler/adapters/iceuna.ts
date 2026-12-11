/** 冰封仙果 ICE UNA(iceuna)的解析規則:https://www.iceuna.com/franchise_conditions.php */
import { findByText, findEmail, findPhone, labelValue, linksOf, loadHtml, textOf } from "../html";
import type { AdapterOutput, BrandAdapter } from "../types";

export const iceunaAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟事項/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(加盟事項)" } };
  }
  const text = textOf(doc);

  // 「不收營運抽成、無須保證金」:保證金是 0 元;抽成不算權利金,不收
  const fees: AdapterOutput["fees"] = {};
  if (/無須保證金/.test(text)) fees.deposit = { raw: "無須保證金", min: 0, max: 0, period: "once" };

  // 頁尾電話寫「聯絡電話 886-6-3369666」(沒有加號),補上才認得出國際寫法;總店地址不收
  const phoneText = labelValue(text, /聯絡電話/) ?? "";
  const consult = linksOf(doc).find((link) => link.text === "加盟代理諮詢");

  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: findPhone(phoneText.replace(/(?<![\d+])886-/, "+886-")),
        line: null,
        email: findEmail(labelValue(text, /信箱/) ?? ""),
        formUrl: consult?.href ?? null,
      },
      hqAddress: null,
      companyName: null,
    },
  };
};
