/** 清心福全(chingshin)的解析規則:https://www.chingshin.tw/join.php */
import { dateWithoutYear, findAddress, findByText, findEmail, findPhone, loadHtml, textOf } from "../html";
import type { HtmlNode } from "../html";
import type { BrandAdapter } from "../types";


/** 「舉辦日期 2027.1.13(三)」這類清單項目:找到標籤所在的那一項,回標籤後面的值 */
function itemValue(doc: HtmlNode, label: string): string | null {
  const el = findByText(doc, new RegExp(`^${label}$`));
  if (!el?.parent) return null;
  return textOf(el.parent).replace(label, "").trim() || null;
}

/** 2027.1.13(三) → 2027-01-13;沒寫年份時依抓取日判斷是今年或明年 */
function toIsoDate(text: string, fetchedAt: Date): string | null {
  const m = /^(?:(\d{4})[./年-])?(\d{1,2})[./月-](\d{1,2})/.exec(text);
  if (!m) return null;
  if (!m[1]) return dateWithoutYear(Number(m[2]), Number(m[3]), fetchedAt);
  return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
}

export const chingshinAdapter: BrandAdapter = (html, { fetchedAt }) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟說明會/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟說明會」區塊" } };
  }
  const text = textOf(doc);

  const date = toIsoDate(itemValue(doc, "舉辦日期") ?? "", fetchedAt);
  const place = itemValue(doc, "舉辦地點");
  const headOfficeAt = text.indexOf("總公司");

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: date && place ? [{ date, place, url: null }] : [],
      contacts: { phone: findPhone(text), line: null, email: findEmail(text), formUrl: null },
      hqAddress: headOfficeAt === -1 ? null : findAddress(text.slice(headOfficeAt)),
      companyName: null,
    },
  };
};
