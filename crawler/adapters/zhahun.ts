/** 炸魂雞排(zhahun)的解析規則:https://zhahun.tw/page/%E5%8A%A0%E7%9B%9F%E8%B3%87%E8%A8%8A */
import { findAddress, findByText, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

export const zhahunAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加入炸魂/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加入炸魂」區塊" } };
  }
  // 加盟專線是手機號碼、email 被 Cloudflare 隱藏,都不收;只收頁尾的地址連結
  const mapLink = linksOf(doc).find((link) => /google\.[a-z.]+\/maps/.test(link.href));

  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: null,
      briefings: [],
      contacts: { phone: null, line: null, email: null, formUrl: null },
      hqAddress: mapLink ? findAddress(mapLink.text) : null,
      companyName: null,
    },
  };
};
