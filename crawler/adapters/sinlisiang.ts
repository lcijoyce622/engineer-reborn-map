/** 國哥炸雞雞排(sinlisiang)的解析規則:https://www.sinlisiang.com.tw/franchise.htm */
import { findAddress, findByText, findCompanyName, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const sinlisiangAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /國哥炸雞加盟條件/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「國哥炸雞加盟條件」區塊" } };
  }
  const lines = linesOf(doc);
  // 頁尾電話寫成「(06)-2039131」,先改成「06-2039131」
  const phone = lines.find((l) => l.startsWith("客服"));
  const email = lines.find((l) => l.startsWith("信箱"));
  const address = lines.find((l) => l.startsWith("總部地址"));
  const company = lines.find((l) => l.includes("有限公司"));
  const line = linksOf(doc).find((link) => /^https:\/\/line\.me\//.test(link.href));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: phone ? findPhone(phone.replace(/\((0\d+)\)-?/, "$1-")) : null,
        line: line?.href ?? null,
        email: email ? findEmail(email) : null,
        formUrl: null,
      },
      hqAddress: address ? findAddress(address) : null,
      companyName: company ? findCompanyName(company) : null,
    },
  };
};
