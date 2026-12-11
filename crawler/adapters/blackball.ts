/** 黑丸嫩仙草(blackball)的解析規則:https://www.blackball.com.tw/pages/加盟黑丸 */
import { findAddress, findByText, findCompanyName, findEmail, findPhone, linesOf, lineValueOf, linksOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

export const blackballAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /門市街邊店/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(門市街邊店)" } };
  }
  const lines = linesOf(doc);

  // 攤車、攤點、門市三種店型;取寫得最完整的門市街邊店
  const start = lines.findIndex((l) => l.includes("門市街邊店"));
  const store = lines.slice(start + 1, start + 10);
  const fees: AdapterOutput["fees"] = {};
  const franchiseFee = lineValueOf(store, "加盟金");
  if (franchiseFee) fees.franchiseFee = parseMoney(franchiseFee, "once");
  // 設備和裝修分開寫,合成一個原文;金額看不懂時只保留原文
  const equipment = lineValueOf(store, "設備金額");
  const decoration = lineValueOf(store, "裝修金額")?.replace(/\(.*$/, "");
  const fitout = [equipment && `設備金額${equipment}`, decoration && `裝修金額${decoration}`].filter((s): s is string => !!s);
  if (fitout.length > 0) fees.fitout = parseMoney(fitout.join(";"), "once");

  const area = /(\d+)\s*[-～~]\s*(\d+)\s*坪/.exec(lineValueOf(store, "坪數需求") ?? "");
  const phone = lineValueOf(lines, "電話");
  const email = lineValueOf(lines, "電子郵件");
  const address = lineValueOf(lines, "地址");
  const company = lineValueOf(lines, "公司名稱");
  const form = linksOf(doc).find((link) => link.text === "立即申請門市");

  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: area ? { min: Number(area[1]), max: Number(area[2]) } : null,
      briefings: [],
      contacts: {
        phone: phone ? findPhone(phone) : null,
        line: null,
        email: email ? findEmail(email) : null,
        formUrl: form?.href ?? null,
      },
      hqAddress: address ? findAddress(address) : null,
      companyName: company ? findCompanyName(company) : null,
    },
  };
};
