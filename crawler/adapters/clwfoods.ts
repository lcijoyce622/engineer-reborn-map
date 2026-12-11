/** 協力旺(clwfoods)的解析規則:https://clwfoods.com.tw/join.php */
import { findAddress, findByText, findCompanyName, findEmail, findPhone, linesOf, loadHtml, textOf } from "../html";
import type { HtmlNode } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

/** 「0 加盟金」這類數字在前、標籤在後的寫法:回標籤前面的金額文字 */
function priceBefore(doc: HtmlNode, label: string): string | null {
  const el = findByText(doc, new RegExp(`^${label}$`));
  return el ? textOf(el).replace(label, "").trim() || null : null;
}

export const clwfoodsAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /^加盟金$/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟金」區塊" } };
  }
  const text = textOf(doc);
  const address = linesOf(doc).find((line) => /^ADD[：:]/.test(line));

  const fees: AdapterOutput["fees"] = {};
  const franchiseFee = priceBefore(doc, "加盟金");
  if (franchiseFee) fees.franchiseFee = parseMoney(franchiseFee, "once");
  const royalty = priceBefore(doc, "權利金");
  if (royalty) fees.royalty = parseMoney(royalty, "once");

  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: findPhone(text), line: null, email: findEmail(text), formUrl: null },
      hqAddress: address ? findAddress(address) : null,
      companyName: findCompanyName(text),
    },
  };
};
