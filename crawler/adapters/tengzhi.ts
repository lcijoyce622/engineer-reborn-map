/** 騰之雞排(tengzhi)的解析規則:https://tengzhi.tw/ */
import { findAddress, findByText, findCompanyName, linesOf, linksOf, loadHtml } from "../html";
import { parseMoney } from "../money";
import type { AdapterOutput, BrandAdapter } from "../types";

export const tengzhiAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /^\s*加盟優勢\s*$/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟優勢」區塊" } };
  }
  const lines = linesOf(doc);
  const text = lines.join("\n");

  const fees: AdapterOutput["fees"] = {};
  // 官網寫「免保證金、免抽成、免權利金」:金額就是 0 元;parseMoney 看不懂「免」,這裡直接寫 0
  if (/免保證金/.test(text)) fees.deposit = { raw: "免保證金", min: 0, max: 0, period: "once" };
  if (/免權利金/.test(text)) fees.royalty = { raw: "免權利金", min: 0, max: 0, period: "monthly" };
  // 三個方案(豪華版、經濟版、品牌結盟),收第一個寫「起」的豪華版
  const plan = lines.find((l) => /^NT\$\s*[\d,]+\s*起$/.test(l));
  if (plan) fees.totalInvestment = parseMoney(plan, "once");

  const address = lines.find((l) => l.startsWith("總部地址"));
  const line = linksOf(doc).find((link) => /^https:\/\/line\.me\//.test(link.href));
  const company = lines.find((l) => l.includes("有限公司"));

  // 總部電話是手機、email 被網站加密,都不收;「全台 90+ 分店」沒分直營加盟
  return {
    status: "ok",
    value: {
      fees,
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: line?.href ?? null, email: null, formUrl: null },
      hqAddress: address ? findAddress(address) : null,
      companyName: company ? findCompanyName(company) : null,
    },
  };
};
