/** 酵速工坊自助洗衣(ez-laundry)的解析規則:https://www.ez-laundry.com.tw/article.php?new_csn=1000&lang=TS */
import { findByText, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const ezLaundryAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /專業加盟/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「專業加盟」區塊" } };
  }
  const lines = linesOf(doc);

  // 頁尾的地址是門市(含旗艦店),不收;第二支電話是手機,findPhone 會自己丟掉
  const phoneLine = lines.find((l) => l.startsWith("電話"));
  const emailLine = lines.find((l) => l.startsWith("信箱"));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: phoneLine ? findPhone(phoneLine) : null,
        line: linksOf(doc).find((l) => /lin\.ee/.test(l.href))?.href ?? null,
        email: emailLine ? findEmail(emailLine) : null,
        formUrl: null,
      },
      hqAddress: null,
      companyName: null,
    },
  };
};
