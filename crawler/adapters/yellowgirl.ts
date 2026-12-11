/** 黃毛丫頭(yellowgirl)的解析規則:https://yellowgirl.tw/zh/franchise */
import { findByText, findPhone, linksOf, loadHtml, textOf } from "../html";
import { parseMoney } from "../money";
import type { MoneyValue } from "@/lib/brands/types";
import type { BrandAdapter } from "../types";

const LINE_HREF = /^https:\/\/(?:lin\.ee|line\.me)\//;
const AREA = /(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)\s*坪/g;
const INVESTMENT = /NT\$\s*\d[\d,]*\s*[–-]\s*\d[\d,]*\s*萬/g;

/** 兩種店型各寫一個資金範圍:合併成一個,原文照順序串起來 */
function mergeInvestments(raws: string[]): MoneyValue | null {
  if (raws.length === 0) return null;
  const parts = raws.map((raw) => parseMoney(raw, "once"));
  const mins = parts.map((p) => p.min).filter((v): v is number => v !== null);
  const maxs = parts.map((p) => p.max).filter((v): v is number => v !== null);
  return {
    raw: raws.join("、"),
    min: mins.length > 0 ? Math.min(...mins) : null,
    max: maxs.length > 0 ? Math.max(...maxs) : null,
    period: "once",
  };
}

export const yellowgirlAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /店型選擇|預約加盟/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟區塊(店型選擇)" } };
  }
  const text = textOf(doc);

  const areas = [...text.matchAll(AREA)].map((m) => [Number(m[1]), Number(m[2])]);
  const totalInvestment = mergeInvestments(text.match(INVESTMENT) ?? []);
  const line = linksOf(doc).find((link) => LINE_HREF.test(link.href));

  // 官網的加盟表單在頁面內、沒有獨立網址;email 被網站遮住,不收
  return {
    status: "ok",
    value: {
      fees: totalInvestment ? { totalInvestment } : {},
      storeCount: { direct: null, franchise: null },
      areaPing:
        areas.length > 0 ? { min: Math.min(...areas.map(([lo]) => lo)), max: Math.max(...areas.map(([, hi]) => hi)) } : null,
      briefings: [],
      contacts: { phone: findPhone(text), line: line?.href ?? null, email: null, formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
