/** 人生辣舖頭(laputou)的解析規則:https://laputou.com/paper/contact_index.php?title_id=15532 */
import { findAddress, findByText, findCompanyName, findEmail, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

// 加盟專線和頁尾電話都是手機,不收;LINE 圖示實際連到 Instagram,所以 LINE 只收 line 網域的連結;諮詢表單在頁面內,沒有網址
export const laputouAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟專線/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟專線」區塊" } };
  }
  const lines = linesOf(doc);
  const email = lines.map((l) => findEmail(l)).find((e) => e !== null);
  const address = lines.map((l) => findAddress(l)).find((a) => a !== null);
  const line = linksOf(doc).find((link) => /line\.me|lin\.ee/.test(link.href));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: line?.href ?? null, email: email ?? null, formUrl: null },
      hqAddress: address ?? null,
      companyName: findCompanyName(lines.find((l) => l.includes("有限公司")) ?? ""),
    },
  };
};
