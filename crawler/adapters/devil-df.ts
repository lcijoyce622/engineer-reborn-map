/** 惡魔雞排(devil-df)的解析規則:https://www.devil-df.com.tw/join.php */
import { findByText, findPhone, linesOf, linksOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

export const devilDfAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /國內加盟準備金/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「國內加盟準備金」區塊" } };
  }
  const lines = linesOf(doc);
  const text = lines.join("\n");

  // 兩種方案(攤位 0 元、店面 10 萬),收寫得最完整的店面式
  const fees: AdapterOutput["fees"] = {};
  const franchiseFee = /店面加盟金\s*([^（(\n]+)/.exec(text);
  if (franchiseFee) fees.franchiseFee = parseMoney(franchiseFee[1].trim(), "once");
  // 保證金寫在標籤那一行的下一行;「預約保證金」是另一筆,不收
  const depositAt = lines.findIndex((l) => /^保證金[：:]$/.test(l));
  const deposit = depositAt === -1 ? null : /新台幣\s*[\d,.]+\s*萬?/.exec(lines[depositAt + 1] ?? "");
  if (deposit) fees.deposit = parseMoney(deposit[0], "once");

  const contact = lines.find((l) => l.startsWith("電洽"));
  const form = linksOf(doc).find((link) => /我要加盟/.test(link.text));

  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: contact ? findPhone(contact) : null, line: null, email: null, formUrl: form?.href ?? null },
      hqAddress: null,
      companyName: null,
    },
  };
};
