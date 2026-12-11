/** 山葉音樂教室(yamahamusic)的解析規則:https://www.yamahamusic.tw/yms/music-lesson/franchise */
import { findByText, findCompanyName, findPhone, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const yamahamusicAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟條件/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟條件」區塊" } };
  }
  const lines = linesOf(doc);
  const text = lines.join("\n");
  const area = /總使用面積不得低於\s*(\d+(?:\.\d+)?)\s*坪/.exec(text);
  const copyright = lines.find((l) => l.includes("©") && l.includes("有限公司"));
  // 諮詢專線是 0809 開頭,不是市話或 0800,findPhone 不收
  const hotline = lines.find((l) => l.includes("諮詢專線"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: area ? { min: Number(area[1]), max: null } : null,
      briefings: [],
      contacts: { phone: hotline ? findPhone(hotline) : null, line: null, email: null, formUrl: null },
      hqAddress: null,
      companyName: copyright ? findCompanyName(copyright) : null,
    },
  };
};
