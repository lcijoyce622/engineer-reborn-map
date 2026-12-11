/** 蔬鍋藝(sugoi-shabu-shabu)的解析規則:https://sugoi-shabu-shabu.tw/加盟專區/ */
import { findByText, findPhone, linesOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

// 金額寫中文大寫數字(參拾萬元整),parseMoney 讀不出數字,只留原文;頁面上的地址都是分店,不收
export const sugoiShabuShabuAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /^加盟金額$/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟金額」區塊" } };
  }
  const lines = linesOf(doc);
  const text = lines.join("\n");

  const fees: AdapterOutput["fees"] = {};
  const franchiseFee = /加盟金(新台幣[^(（\n]+)/.exec(text);
  if (franchiseFee) fees.franchiseFee = parseMoney(franchiseFee[1], "once");
  const deposit = /原物料保證金(新台幣[^(（\n]+)/.exec(text);
  if (deposit) fees.deposit = parseMoney(deposit[1], "once");

  const area = /使用坪數需\s*(\d+)\s*坪以上/.exec(text);
  const hotlineIndex = lines.indexOf("加盟專線");

  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: area ? { min: Number(area[1]), max: null } : null,
      briefings: [],
      contacts: {
        phone: hotlineIndex === -1 ? null : findPhone(lines[hotlineIndex + 1] ?? ""),
        line: null,
        email: null,
        formUrl: null,
      },
      hqAddress: null,
      companyName: null,
    },
  };
};
