/** 大滷桶(daruton)的解析規則:https://www.daruton.com.tw/join.html */
import { findAddress, findByText, findCompanyName, findPhone, linesOf, linksOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

export const darutonAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /最低開業總成本/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「最低開業總成本試算」區塊" } };
  }
  const lines = linesOf(doc);
  const text = lines.join("\n");

  const fees: AdapterOutput["fees"] = {};
  // 官網寫「免加盟金」:金額就是 0 元;parseMoney 看不懂「免」,這裡直接寫 0
  if (/免加盟金/.test(text)) fees.franchiseFee = { raw: "免加盟金", min: 0, max: 0, period: "once" };
  const fitout = /餐車生財器具只要\s*([\d,]+\s*元)/.exec(text);
  if (fitout) fees.fitout = parseMoney(fitout[1], "once");

  // 電子信箱被網站編碼隱藏([email protected]),讀不到,不收
  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: findPhone(text),
        line: linksOf(doc).find((l) => /lin\.ee/.test(l.href))?.href ?? null,
        email: null,
        formUrl: null,
      },
      hqAddress: lines.map((l) => findAddress(l)).find((a) => a !== null) ?? null,
      companyName: findCompanyName(lines.find((l) => l.includes("©")) ?? ""),
    },
  };
};
