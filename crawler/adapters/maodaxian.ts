/** 冒大仙冒菜麻辣燙(maodaxian)的解析規則:https://maodaxian.com.tw/%e5%8a%a0%e7%9b%9f%e5%86%92%e5%a4%a7%e4%bb%99/ */
import { findByText, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const maodaxianAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟表單/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(加盟表單)" } };
  }
  const links = linksOf(doc);
  const form = links.find((link) => /加盟表單/.test(link.text));
  const line = links.find((link) => /lin\.ee\/|line\.me\//.test(link.href));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: line?.href ?? null, email: null, formUrl: form?.href ?? null },
      hqAddress: null,
      companyName: null,
    },
  };
};
