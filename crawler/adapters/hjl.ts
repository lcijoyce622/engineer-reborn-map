/** 韓金量韓式炸雞(hjl)的解析規則:https://www.hjl.com.tw/paper/contact_index.php?title_id=18457 */
import { findAddress, findByText, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const hjlAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /創業圓夢/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(創業圓夢)" } };
  }
  const text = linesOf(doc).join("\n");
  const line = linksOf(doc).find((link) => /加入LINE好友/.test(link.text));

  // 電話是手機,findPhone 會丟掉;「填寫加盟詢問說明表」只連到同頁的表單位置,不收;地址沒寫門牌號碼,findAddress 不收
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: findPhone(text), line: line?.href ?? null, email: findEmail(text), formUrl: null },
      hqAddress: findAddress(text),
      companyName: null,
    },
  };
};
