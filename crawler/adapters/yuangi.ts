/** 元氣早午餐(yuangi)的解析規則:https://www.yuangi.com.tw/franchise_policy.php */
import { findByText, findPhone, linesOf, linksOf, loadHtml, textOf } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

export const yuangiAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟須知/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟須知」區塊" } };
  }
  const lines = linesOf(doc);
  const cell = (label: string): string | null => {
    const th = findByText(doc, new RegExp(`^\\s*${label}\\s*$`));
    let td = th?.next ?? null;
    while (td && td.type !== "tag") td = td.next;
    return td ? textOf(td) : null;
  };

  const fees: AdapterOutput["fees"] = {};
  // 加盟金額依地區寫了四行(128 萬、138 萬),取第一行(嘉義以南),原文照抄
  const amountLine = lines.find((line) => /新台幣:\d+萬元整/.test(line));
  const amount = amountLine ? /(新台幣:\d+萬元整)/.exec(amountLine)?.[1] : null;
  if (amount) fees.franchiseFee = parseMoney(amount, "once");
  const deposit = cell("保證金");
  if (deposit) fees.deposit = parseMoney(deposit, "once");
  const area = /(\d+(?:\.\d+)?)\s*坪以上/.exec(cell("坪數限定") ?? "");
  const hotline = lines.find((line) => line.startsWith("加盟服務專線"));
  const form = linksOf(doc).find((l) => /我要加盟/.test(l.text));

  // 頁尾「地址」是大社總店,不是總部,不收
  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: area ? { min: Number(area[1]), max: null } : null,
      briefings: [],
      contacts: { phone: hotline ? findPhone(hotline) : null, line: null, email: null, formUrl: form?.href ?? null },
      hqAddress: null,
      companyName: null,
    },
  };
};
