/** 洗衣美學(宏宇洗衣設備)(alliance-laundry)的解析規則:https://alliance-laundry.com.tw/support-%e8%87%aa%e5%8a%a9%e6%b4%97%e8%a1%a3%e8%a8%ad%e5%82%99%e5%8a%a0%e7%9b%9f/ */
import { findByText, findCompanyName, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { AdapterOutput, BrandAdapter } from "../types";

export const allianceLaundryAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟洗衣美學/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟洗衣美學」區塊" } };
  }
  const lines = linesOf(doc);
  const text = lines.join("\n");

  // 官網寫「不需要加盟金」:金額就是 0 元;parseMoney 看不懂,這裡直接寫 0
  const fees: AdapterOutput["fees"] = {};
  if (/不需要加盟金/.test(text)) fees.franchiseFee = { raw: "不需要加盟金", min: 0, max: 0, period: "once" };

  // 服務專線是市話;加盟專線是手機,不收
  const phoneLine = lines.find((l) => l.startsWith("服務專線"));
  const emailLine = lines.find((l) => /^E-mail/i.test(l));

  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: phoneLine ? findPhone(phoneLine) : null,
        line: linksOf(doc).find((l) => /lin\.ee/.test(l.href))?.href ?? null,
        email: emailLine ? findEmail(emailLine) : null,
        formUrl: null,
      },
      hqAddress: null,
      companyName: findCompanyName(lines.find((l) => l.includes("版權所有")) ?? ""),
    },
  };
};
