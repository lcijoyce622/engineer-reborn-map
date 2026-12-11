/** 雞排本色(chickaron)的解析規則:https://www.chickaron.com/franchisee.php */
import { findByText, findEmail, linesOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const chickaronAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /DOMESTIC FRANCHISE/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「DOMESTIC FRANCHISE」區塊" } };
  }
  const lines = linesOf(doc);
  const text = lines.join("\n");
  // 第一筆常見問答是國內加盟;海外代理的寫法是 ㎡,不會對到
  const area = /建議門市空間坪數\s*(\d+(?:\.\d+)?)\s*坪以上/.exec(text);
  const mailLine = lines.find((line) => line.includes("將寄送至"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: area ? { min: Number(area[1]), max: null } : null,
      briefings: [],
      contacts: { phone: null, line: null, email: mailLine ? findEmail(mailLine) : null, formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
