/** 魔彩自助洗衣(magicbubble-laundry)的解析規則:https://www.magicbubble-laundry.com/joinus.html */
import { findAddress, findByText, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

export const magicbubbleLaundryAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟專線/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟專線區塊" } };
  }
  const lines = linesOf(doc);
  const text = lines.join("\n");

  const fees: AdapterOutput["fees"] = {};
  if (/免加盟金/.test(text)) fees.franchiseFee = { raw: "免加盟金", min: 0, max: 0, period: "once" };
  if (/免權利金/.test(text)) fees.royalty = { raw: "免權利金", min: 0, max: 0, period: "monthly" };
  const total = /總投資金額控制在\s*(\d+萬以內)/.exec(text);
  if (total) fees.totalInvestment = parseMoney(total[1], "once");

  const area = /(\d+)\s*[~～-]\s*(\d+)\s*坪/.exec(text);
  const hotline = lines.find((l) => l.startsWith("加盟專線"));

  // 加盟專線頁尾另外列的兩支是手機號碼,findPhone 會自己丟掉
  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: area ? { min: Number(area[1]), max: Number(area[2]) } : null,
      briefings: [],
      contacts: {
        phone: hotline ? findPhone(hotline) : null,
        line: linksOf(doc).find((l) => /^https:\/\/line\.me\//.test(l.href))?.href ?? null,
        email: findEmail(text),
        formUrl: null,
      },
      hqAddress: lines.find((l) => findAddress(l) === l) ?? null,
      companyName: null,
    },
  };
};
