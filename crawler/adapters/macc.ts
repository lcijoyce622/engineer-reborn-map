/** 早安美芝城(macc)的解析規則:https://www.macc.com.tw/franchise_feature.php */
import { findByText, findPhone, labelValue, linksOf, loadHtml, textOf } from "../html";
import { parseMoney } from "../money";
import type { BrandAdapter } from "../types";

const EQUIPMENT_FEE = /設備金（含教育訓練費）：約?\s*([^。]+)。/;

export const maccAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /我要創業|線上加盟/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(我要創業)" } };
  }
  const text = textOf(doc);
  const links = linksOf(doc);

  // 頁尾有公司電話和創業專線,只收創業專線
  const phoneText = labelValue(text, /創業專線/);
  const equipment = EQUIPMENT_FEE.exec(text)?.[1];
  return {
    status: "ok",
    value: {
      fees: equipment ? { fitout: parseMoney(equipment, "once") } : {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: phoneText ? findPhone(phoneText) : null,
        line: links.find((link) => /^https:\/\/page\.line\.me\//.test(link.href))?.href ?? null,
        email: null,
        formUrl: links.find((link) => link.text === "線上加盟")?.href ?? null,
      },
      hqAddress: null,
      companyName: null,
    },
  };
};
