/** 巴豆夭百元美味鍋物(ba-dou-yao)的解析規則:https://www.ba-dou-yao.com/paper/other_page.php?id=13783 */
import { findAddress, findByText, findEmail, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

// 「先不收取加盟金」沒有金額,不算費用;頁尾電話是手機,不收
export const baDouYaoAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟條件/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟條件」區塊" } };
  }
  const lines = linesOf(doc);
  const area = lines.map((l) => /店面基本坪數\s*(\d+(?:\.\d+)?)\s*坪以上/.exec(l)).find((m) => m !== null);
  const email = lines.map((l) => findEmail(l)).find((e) => e !== null);
  const address = lines.map((l) => findAddress(l)).find((a) => a !== null);
  const line = linksOf(doc).find((link) => /line\.me|lin\.ee/.test(link.href));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: area ? { min: Number(area[1]), max: null } : null,
      briefings: [],
      contacts: { phone: null, line: line?.href ?? null, email: email ?? null, formUrl: null },
      hqAddress: address ?? null,
      companyName: null,
    },
  };
};
