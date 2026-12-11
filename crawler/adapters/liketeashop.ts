/** 老賴茶棧(liketeashop)的解析規則:https://www.liketeashop.com/tw/join-us */
import { findByText, findEmail, findPhone, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const liketeashopAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟洽詢表單/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟洽詢表單」區塊" } };
  }
  const lines = linesOf(doc);
  const mail = lines.find((l) => l.startsWith("信箱"));

  // 加盟專線是手機號碼不收;洽詢表單是頁面內的表單,沒有網址
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: findPhone(lines.find((l) => l.startsWith("電話")) ?? ""), line: null, email: mail ? findEmail(mail) : null, formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
