/** 雞大爺(久香食品)(chiu-hsiang)的解析規則:https://www.chiu-hsiang.com.tw/ */
import { findByText, findCompanyName, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const chiuHsiangAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  // 頁面是久香旗下四個品牌的聯絡卡;導覽列也有「雞大爺」,所以先從「加盟專線」往上找到包著聯絡卡的區塊,只取標題是「雞大爺」那張卡的 LINE
  const hotline = findByText(doc, /^加盟專線$/);
  let section = hotline?.parent ?? null;
  while (section && !findByText(section, /^雞大爺$/)) section = section.parent;
  const title = section ? findByText(section, /^雞大爺$/) : null;
  if (!title) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到雞大爺的聯絡卡" } };
  }
  const lines = linesOf(doc);
  const card = title.parent ? linksOf(title.parent) : [];
  const company = lines.find((line) => line.includes("有限公司"));

  // 加盟專線是手機,findPhone 會丟掉
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: findPhone(lines.join("\n")),
        line: card.find((link) => /line\.me|lin\.ee/.test(link.href))?.href ?? null,
        email: null,
        formUrl: null,
      },
      hqAddress: null,
      companyName: company ? findCompanyName(company) : null,
    },
  };
};
