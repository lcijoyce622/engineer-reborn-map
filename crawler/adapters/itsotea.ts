/** 一手私藏世界紅茶(itsotea)的解析規則:https://www.itsotea.com/join_process.php */
import { findAddress, findByText, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const itsoteaAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟說明/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟說明」區塊" } };
  }
  const links = linksOf(doc);

  // 「前往授權申請」是區域授權,不是加盟申請表單
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: null,
        line: links.find((l) => /^https:\/\/lin\.ee\//.test(l.href))?.href ?? null,
        email: null,
        formUrl: links.find((l) => l.text === "前往申請加盟")?.href ?? null,
      },
      hqAddress: linesOf(doc).map(findAddress).find((a) => a !== null) ?? null,
      companyName: null,
    },
  };
};
