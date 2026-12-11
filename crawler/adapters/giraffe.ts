/** 長頸鹿美語(giraffe)的解析規則:https://giraffe.com.tw/franchise/ */
import { findAddress, findByText, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { AdapterOutput, BrandAdapter } from "../types";

// 說明會標題寫民國年(115/12/24(四) 加盟說明會)
const SESSION_TITLE = /^(\d{2,3})\/(\d{1,2})\/(\d{1,2})\(.\)\s*加盟說明會$/;
const ROC_YEAR_OFFSET = 1911;

function pad(value: string): string {
  return value.padStart(2, "0");
}

// 分校數同頁寫 280、300 兩種,分校沒分直營加盟,門市數不收;頁面沒有 email、金額
export const giraffeAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟資訊|加盟說明會/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟資訊區塊" } };
  }
  const lines = linesOf(doc);
  const text = lines.join("\n");

  // 標題後面第一個「地點 ...」是說明會場地
  const briefings: AdapterOutput["briefings"] = [];
  lines.forEach((line, index) => {
    const title = SESSION_TITLE.exec(line);
    if (!title) return;
    const place = lines.slice(index + 1, index + 4).find((l) => l.startsWith("地點"));
    if (!place) return;
    const date = `${Number(title[1]) + ROC_YEAR_OFFSET}-${pad(title[2])}-${pad(title[3])}`;
    briefings.push({ date, place: place.replace(/^地點\s*/, ""), url: null });
  });

  const area = /實際使用坪數在\s*(\d+)\s*坪以上/.exec(text);
  const headOffice = lines.find((l) => l.startsWith("總管理處"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: area ? { min: Number(area[1]), max: null } : null,
      briefings,
      contacts: {
        phone: headOffice ? findPhone(headOffice) : null,
        line: linksOf(doc).find((l) => /^https:\/\/(?:lin\.ee|line\.me)\//.test(l.href))?.href ?? null,
        email: null,
        formUrl: null,
      },
      hqAddress: lines.find((l) => findAddress(l) === l) ?? null,
      companyName: null,
    },
  };
};
