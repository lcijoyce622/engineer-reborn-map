/** 衣必洗自助洗衣(chuanci)的解析規則:https://chuanci.com.tw/index.jsp?exec=infopage/view&changId=5 */
import { findByText, findCompanyName, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

// 總公司那行同時寫了市話和手機,只收市話;地址「彰化市…」沒有區,共用的地址工具認不得,不收
export const chuanciAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟業務/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟業務」區塊" } };
  }
  const lines = linesOf(doc);
  const hq = lines.find((l) => l.startsWith("總公司")) ?? "";
  const line = linksOf(doc).find((link) => /line\.me|lin\.ee/.test(link.href));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: findPhone(hq), line: line?.href ?? null, email: findEmail(hq), formUrl: null },
      hqAddress: null,
      companyName: findCompanyName(lines.find((l) => l.includes("有限公司")) ?? ""),
    },
  };
};
