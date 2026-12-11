/** 米賀咖啡(mehercafe)的解析規則:https://mehercafe.com/topics/branding-alliance */
import { compactAddress, findAddress, findByText, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const mehercafeAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /^\s*咖啡品牌加盟\s*$/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「咖啡品牌加盟」標題" } };
  }
  const lines = linesOf(doc);
  // 頁尾的總部資料:「電話:」「地址:」兩行;文章裡各分店的電話地址不收
  const phoneLine = lines.find((line) => line.startsWith("電話："));
  const addressLine = lines.find((line) => line.startsWith("地址："));

  // 頁尾 Email 被網站加密成「[email protected]」,看不到信箱,不收;加盟表單是文章裡的圖片按鈕,沒有網址
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: {
        phone: phoneLine ? findPhone(phoneLine) : null,
        line: linksOf(doc).find((l) => /^https:\/\/line\.me\//.test(l.href))?.href ?? null,
        email: null,
        formUrl: null,
      },
      hqAddress: addressLine ? findAddress(compactAddress(addressLine)) : null,
      companyName: null,
    },
  };
};
