/** 佳音英語(je)的解析規則:https://je.joy.com.tw/franchise */
import { findAddress, findByText, findPhone, linesOf, linksOf, loadHtml } from "../html";
import type { BrandAdapter } from "../types";

const LINE_URL = /^https:\/\/(?:lin\.ee|line\.me|page\.line\.me)\//;

export const jeAdapter: BrandAdapter = (html) => {
  const doc = loadHtml(html);
  if (!findByText(doc, /加盟辦法/)) {
    return { status: "error", error: { code: "PARSE_FAILED", message: "找不到「加盟辦法」區塊" } };
  }
  const lines = linesOf(doc);
  const links = linksOf(doc);
  const after = (label: RegExp): string => {
    const index = lines.findIndex((l) => label.test(l));
    return index === -1 ? "" : (lines[index + 1] ?? "");
  };
  const area = /班舍(\d+(?:\.\d+)?)\s*坪以上/.exec(lines.join("\n"));

  // 電話和地址取頁尾的總公司;說明會三地的專線、LINE 取第一個(北區,地址同總公司);頁尾地址前面的郵遞區號去掉
  return {
    status: "ok",
    value: {
      fees: {},
      storeCount: { direct: null, franchise: null },
      areaPing: area ? { min: Number(area[1]), max: null } : null,
      briefings: [],
      contacts: {
        phone: findPhone(after(/^TEL$/)),
        line: links.find((l) => LINE_URL.test(l.href))?.href ?? null,
        email: null,
        formUrl: links.find((l) => l.text === "立即加盟")?.href ?? null,
      },
      hqAddress: findAddress(after(/^ADD$/).replace(/^\d{3,6}/, "")),
      companyName: null,
    },
  };
};
