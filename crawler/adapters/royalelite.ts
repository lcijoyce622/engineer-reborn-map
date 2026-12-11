/** 皇家菁英美語(royalelite)的解析規則:https://royalelite.com.tw/website/join/advantages */
import { findAddress, findByText, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const royaleliteAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟優勢/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(加盟優勢)" } };
  }
  const lines = linesOf(doc);
  const phoneLine = lines.find((l) => l.startsWith("聯絡電話"));
  const addressLine = lines.find((l) => l.startsWith("公司地址"));

  // 電子信箱被網站編碼隱藏([email protected]),讀不到,不收
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: phoneLine ? findPhone(phoneLine) : null,
        line: null,
        email: null,
        formUrl: linksOf(doc).find((link) => link.text === "加盟申請")?.href ?? null,
      },
      hqAddress: addressLine ? findAddress(addressLine) : null,
      companyName: null,
    },
  };
};
