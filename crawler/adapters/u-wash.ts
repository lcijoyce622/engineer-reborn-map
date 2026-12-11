/** 速喜樂 U-Wash(u-wash)的解析規則:https://www.u-wash.com.tw/affiliate */
import { findByText, findEmail, linesOf, loadHtml } from "../html";
import type { MoneyValue } from "@/lib/brands/types";
import type { AdapterOutput, BrandAdapter } from "../types";

// 頁尾的 LINE 網址只是文字、沒有連結,不收;「營業坪數10坪,建議20坪以上」分不出下限,不收
export const uWashAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟金/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到加盟金問答" } };
  }
  const lines = linesOf(doc);
  const fees: AdapterOutput["fees"] = {};
  if (lines.some((l) => /免加盟金/.test(l))) {
    const free: MoneyValue = { raw: "免加盟金", min: 0, max: 0, period: "once" };
    fees.franchiseFee = free;
  }
  const email = lines.map((l) => findEmail(l)).find((e) => e !== null);

  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: email ?? null, formUrl: null },
      hqAddress: null,
      companyName: null,
    },
  };
};
