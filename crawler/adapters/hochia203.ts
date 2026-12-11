/** 好呷拉麵(hochia203)的解析規則:https://www.hochia203.com/join_us.html */
import { findAddress, findByText, findCompanyName, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const hochia203Adapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟專線/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(加盟專線)" } };
  }
  const lines = linesOf(doc);
  const phoneLine = lines.find((l) => l.includes("加盟專線")) ?? "";
  const addressLine = lines.find((l) => l.startsWith("地址"));
  const form = linksOf(doc).find((link) => link.text === "加盟表單");

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: findPhone(phoneLine), line: null, email: null, formUrl: form?.href ?? null },
      hqAddress: addressLine ? findAddress(addressLine) : null,
      companyName: findCompanyName(lines.find((l) => l.endsWith("有限公司")) ?? ""),
    },
  };
};
