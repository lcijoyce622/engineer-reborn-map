/** 川醉湘麻辣燙(chuanzueisiang)的解析規則:https://www.chuanzueisiang.com/paper/Spicy01.php */
import { findAddress, findByText, findEmail, findPhone, linesOf, linksOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

// 街邊攤和店面式兩種加盟金,取店面式;頁尾有手機和市話兩支,只收市話
export const chuanzueisiangAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加入川醉湘/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加入川醉湘」加盟金區塊" } };
  }
  const lines = linesOf(doc);
  const fees: AdapterOutput["fees"] = {};
  const franchiseFee = lines.find((l) => /^店面式加盟金/.test(l));
  if (franchiseFee) fees.franchiseFee = parseMoney(franchiseFee, "once");

  const phone = lines.map((l) => findPhone(l)).find((p) => p !== null);
  const email = lines.map((l) => findEmail(l)).find((e) => e !== null);
  const address = lines.map((l) => findAddress(l)).find((a) => a !== null);
  const line = linksOf(doc).find((link) => /line\.me|lin\.ee/.test(link.href));

  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: phone ?? null, line: line?.href ?? null, email: email ?? null, formUrl: null },
      hqAddress: address ?? null,
      companyName: null,
    },
  };
};
