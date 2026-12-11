/** 二鬼麵舖(oninoodle68)的解析規則:https://oninoodle68.com/joins/ */
import { dateWithoutYear, findByText, linesOf, linksOf, loadHtml } from "../html";
import type { AdapterOutput, BrandAdapter } from "../types";

export const oninoodle68Adapter: BrandAdapter = (html, { fetchedAt }) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟說明會/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(加盟說明會)" } };
  }
  const lines = linesOf(doc);

  // 說明會:「9/12(六) 下午2點～4點」一行、「地點： …」一行;年份沒寫,依抓取日判斷是今年或明年
  const briefings: AdapterOutput["briefings"] = [];
  const dateMatch = lines.map((l) => /^(\d{1,2})\/(\d{1,2})\s*\(/.exec(l)).find((m) => m !== null);
  const placeLine = lines.find((l) => /^地點[:：]/.test(l));
  const place = placeLine?.replace(/^地點[:：]\s*/, "").trim();
  if (dateMatch && place) {
    briefings.push({ date: dateWithoutYear(Number(dateMatch[1]), Number(dateMatch[2]), fetchedAt), place, url: null });
  }
  const line = linksOf(doc).find((link) => /line\.me\//.test(link.href));

  // 加盟專線是手機號碼,不收
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings,
      contacts: { phone: null, line: line?.href ?? null, email: null, formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
