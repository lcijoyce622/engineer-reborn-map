/** 馬克老爹(mk-coffee)的解析規則:https://www.mk-coffee.tw/franchisestore */
import { findByText, findCompanyName, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

// 頁尾地址寫「新北汐止區…」沒有「市」,共用的地址工具認不得,不收
export const mkCoffeeAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /想瞭解關於『馬克老爹』加盟資訊嗎/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟說明(想瞭解關於『馬克老爹』加盟資訊嗎)" } };
  }
  const lines = linesOf(doc);
  const companyIndex = lines.findIndex((l) => l.includes("有限公司"));
  const form = linksOf(doc).find((link) => /填寫表單/.test(link.text));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: companyIndex === -1 ? null : findPhone(lines.slice(companyIndex).join("\n")),
        line: null,
        email: null,
        formUrl: form?.href ?? null,
      },
      hqAddress: null,
      companyName: companyIndex === -1 ? null : findCompanyName(lines[companyIndex]),
    },
  };
};
