/** 冰菓蹦(翔美雪花冰)(charmyfood)的解析規則:https://www.charmyfood.com.tw/page.php?id=962 */
import { findAddress, findByText, findCompanyName, findEmail, findPhone, linesOf, lineValueOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const charmyfoodAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟流程/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(加盟流程)" } };
  }
  const lines = linesOf(doc);
  const phone = lineValueOf(lines, "電話");
  const address = lineValueOf(lines, "總公司");
  const line = linksOf(doc).find((link) => /line\.me\//.test(link.href));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        // 頁尾電話寫「886-7-726-2306」(沒有加號),補上才認得出國際寫法
        phone: phone ? findPhone(phone.replace(/^886-/, "+886-")) : null,
        line: line?.href ?? null,
        email: findEmail(lineValueOf(lines, "信箱") ?? ""),
        formUrl: null,
      },
      hqAddress: address ? findAddress(address) : null,
      companyName: findCompanyName(lines.find((l) => l.includes("有限公司")) ?? ""),
    },
  };
};
