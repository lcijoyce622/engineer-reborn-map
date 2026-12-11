/** 超瑞機器(快洗可得、泡泡先生)(chaorui)的解析規則:https://www.chaorui.com.tw/join.html */
import { free } from "../money";
import { findAddress, findByText, findEmail, findPhone, linesOf, loadHtml } from "../html";
import type { AdapterOutput, BrandAdapter } from "../types";

export const chaoruiAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /自助洗衣店加盟/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「自助洗衣店加盟」區塊" } };
  }
  const lines = linesOf(doc);
  const text = lines.join("\n");
  const hq = lines.find((l) => l.startsWith("台北總公司"));
  const contact = lines.find((l) => /^電話[：:]/.test(l)) ?? "";

  const fees: AdapterOutput["fees"] = {};
  if (/免加盟金/.test(text)) fees.franchiseFee = free("免加盟金", "once");
  if (/免權利金/.test(text)) fees.royalty = free("免權利金", "monthly");

  // 頁面只有「聯絡我們」表單,不算加盟申請表單;標題和頁尾的公司名不同(超瑞機器／超瑞機器工程),不收
  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: findPhone(contact), line: null, email: findEmail(contact), formUrl: null },
      hqAddress: hq ? findAddress(hq) : null,
      companyName: null,
    },
  };
};
