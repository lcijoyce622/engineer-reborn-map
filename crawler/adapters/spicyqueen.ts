/** 麻辣天后炒香鍋(spicyqueen)的解析規則:https://www.spicyqueen.com.tw/define.php?new_sn=24660 */
import { findAddress, findByText, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

// 加盟內容都是圖片;「我要加盟」下的 forms.gle 連結是申請表單(頁首另有一顆圖片按鈕連到另一份表單,不取)
export const spicyqueenAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /我要加盟/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「我要加盟」區塊" } };
  }
  const links = linksOf(doc);
  const lines = linesOf(doc);
  const find = (label: RegExp) => lines.find((l) => label.test(l)) ?? "";

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: findPhone(find(/^電話\s*[:：]/)),
        line: links.find((link) => /line\.me|lin\.ee/.test(link.href))?.href ?? null,
        email: findEmail(find(/^信箱\s*[:：]/)),
        formUrl: links.find((link) => /^https:\/\/forms\.gle\//.test(link.href))?.href ?? null,
      },
      hqAddress: findAddress(find(/^地址\s*[:：]/)),
      companyName: null,
    },
  };
};
