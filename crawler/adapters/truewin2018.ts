/** TrueWin初韻(truewin2018)的解析規則:https://truewin2018.com.tw/join */
import { findAddress, findByText, findCompanyName, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

/** 「<標籤>:<內容>」的一行,回內容 */
function lineValue(lines: string[], label: string): string | null {
  const line = lines.find((l) => l.startsWith(label));
  return line ? line.slice(label.length).replace(/^[:：]\s*/, "") : null;
}

export const truewin2018Adapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /我要加盟/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「我要加盟」區塊" } };
  }
  const lines = linesOf(doc);
  const links = linksOf(doc);
  const address = lineValue(lines, "地址");
  const email = lineValue(lines, "E-mail");
  const phone = lineValue(lines, "電話");
  const companyLine = lines.find((line) => line.includes("有限公司"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: phone ? findPhone(phone) : null,
        // 頁面有 http 和 https 兩個 LINE 連結,取 https 的(「聯絡我們」)
        line: links.find((l) => /^https:\/\/liff\.line\.me\//.test(l.href))?.href ?? null,
        email: email ? findEmail(email) : null,
        formUrl: links.find((l) => l.text === "我要加盟" && /forms\.gle/.test(l.href))?.href ?? null,
      },
      hqAddress: address ? findAddress(address) : null,
      companyName: companyLine ? findCompanyName(companyLine) : null,
    },
  };
};
