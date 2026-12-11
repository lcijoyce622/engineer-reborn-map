/** 小豬很忙蔬果滷味(pigbusy)的解析規則:https://pigbusy.com/join-25/ */
import { findAddress, findByText, linesOf, linksOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

// 加盟專線是手機號碼,不收;28 萬專案、花東離島 20 萬是特殊條件,只收一般的 35 萬
export const pigbusyAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /請撥加盟專線/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「請撥加盟專線」區塊" } };
  }
  const lines = linesOf(doc);
  const text = lines.join("\n");
  const links = linksOf(doc);

  const fees: AdapterOutput["fees"] = {};
  const franchiseFee = /加盟金含生財設備\s*(\d+(?:\.\d+)?萬元)/.exec(text);
  if (franchiseFee) fees.franchiseFee = parseMoney(franchiseFee[1], "once");
  const deposit = /保證金\s*(\d+(?:\.\d+)?萬元)/.exec(text);
  if (deposit) fees.deposit = parseMoney(deposit[1], "once");

  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: null,
        line: links.find((l) => /^https:\/\/line\.me\//.test(l.href))?.href ?? null,
        email: null,
        formUrl: links.find((l) => l.text === "加盟申請")?.href ?? null,
      },
      hqAddress: lines.find((l) => findAddress(l) === l) ?? null,
      companyName: null,
    },
  };
};
