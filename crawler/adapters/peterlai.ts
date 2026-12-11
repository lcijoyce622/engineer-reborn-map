/** 常春藤英語(peterlai)的解析規則:https://www.peterlai.com.tw/?FID=11 */
import { findByText, findCompanyName, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const peterlaiAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /聯盟條件/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「聯盟條件」區塊" } };
  }
  const lines = linesOf(doc);

  // 頁尾的地址標「門市地址」,不收
  const phoneLine = lines.find((l) => l.startsWith("客服電話"));
  const emailLine = lines.find((l) => l.startsWith("客服信箱"));
  const area = /房屋使用空間\s*(\d+)\s*坪/.exec(lines.join("\n"));
  const line = linksOf(doc).find((l) => l.text.includes("加盟總部"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: area ? { min: Number(area[1]), max: Number(area[1]) } : null,
      briefings: [],
      contacts: {
        phone: phoneLine ? findPhone(phoneLine) : null,
        line: line?.href ?? null,
        email: emailLine ? findEmail(emailLine) : null,
        formUrl: null,
      },
      hqAddress: null,
      companyName: findCompanyName(lines.find((l) => l.includes("智網文教股份有限公司")) ?? ""),
    },
  };
};
