/** 麻古茶坊(macutea)的解析規則:https://www.macutea.com.tw/recruit.php */
import { findAddress, findByText, linksOf, loadHtml, textOf } from "../html";
import type { BrandAdapter } from "../types";

export const macuteaAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  const form = linksOf(doc).find((l) => /表單申請/.test(l.text));
  if (!form) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟「表單申請」連結" } };
  }
  const headOffice = findByText(doc, /HEAD OFFICE/)?.parent;

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: null, formUrl: form.href },
      hqAddress: headOffice ? findAddress(textOf(headOffice)) : null,
      companyName: null,
    },
  };
};
