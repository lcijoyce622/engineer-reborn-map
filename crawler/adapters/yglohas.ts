/** 揚格樂活(yglohas)的解析規則:https://yglohas.com.tw/affiliate/ */
import { compactAddress, findAddress, findByText, findCompanyName, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const yglohasAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /歡洗獲利/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「歡洗獲利」加盟模式區塊" } };
  }
  const lines = linesOf(doc);
  const text = lines.join("\n");
  const area = /(\d+(?:\.\d+)?)\s*坪至\s*(\d+(?:\.\d+)?)\s*坪/.exec(text);
  // 「聯絡資訊」底下第一支電話;後面「某先生 + 手機」是手機號碼,不收
  const contactStart = lines.indexOf("聯絡資訊");
  const phone = contactStart === -1 ? null : findPhone(lines.slice(contactStart + 1, contactStart + 3).join("\n"));
  const addressLine = lines.find((line) => findAddress(compactAddress(line)) !== null);
  const companyLine = lines.find((line) => line.includes("有限公司"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: area ? { min: Number(area[1]), max: Number(area[2]) } : null,
      briefings: [],
      contacts: {
        phone,
        line: linksOf(doc).find((l) => /line\.me\/|lin\.ee\//.test(l.href))?.href ?? null,
        email: null,
        formUrl: null,
      },
      hqAddress: addressLine ? findAddress(compactAddress(addressLine)) : null,
      companyName: companyLine ? findCompanyName(companyLine) : null,
    },
  };
};
