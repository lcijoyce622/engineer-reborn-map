/** 費用合併和費用說明:把加盟頁、費用頁讀到的費用合成一份(每筆帶來源),再判斷費用說明是四種的哪一種(docs/tech-v1.md「狀態」)。 */
import { OFFICIAL_FEE_SOURCE_NAME } from "./config";
import type { BrandSource } from "./sourceSchema";
import type { AdapterFees } from "./types";
import { FEE_KEYS } from "@/lib/brands/constants";
import { isMoneyDisclosed } from "@/lib/brands/format";
import type { Brand, Money } from "@/lib/brands/types";

/** 一頁讀到的費用:那一頁的網址和抓取時間 */
export type FeePart = { fees: AdapterFees; url: string; fetchedAt: string };

/** 名單上人工確認過的費用狀態(金額只在圖片或 PDF、官網沒提費用);null = 沒標 */
export type FeeHint = BrandSource["feeHint"];

/**
 * 每個費用項目各自挑:依頁的順序(加盟頁在前)取第一個有數字的;都沒有數字才取第一個有原文的。
 * 挑到的那筆加上來源(官網、那一頁的網址、抓取時間)。
 */
export function mergeFees(parts: FeePart[]): Brand["fees"] {
  const merged: Brand["fees"] = {};
  for (const key of FEE_KEYS) {
    const candidates = parts.flatMap((part) => {
      const value = part.fees[key];
      return value ? [{ value, part }] : [];
    });
    const chosen = candidates.find((c) => isMoneyDisclosed(c.value)) ?? candidates[0];
    if (!chosen) continue;
    const money: Money = {
      ...chosen.value,
      source: { kind: "official", name: OFFICIAL_FEE_SOURCE_NAME, url: chosen.part.url, fetchedAt: chosen.part.fetchedAt },
    };
    merged[key] = money;
  }
  return merged;
}

export type FeeNoteInput = {
  fees: Brand["fees"];
  /** 官網寫明要洽詢的原文和寫它的那一頁 */
  noteText: { text: string; url: string } | null;
  feeHint: FeeHint;
  franchiseUrl: string;
  /** 上次資料裡的費用說明;沒有就是 null */
  previous: Brand["feeNote"] | null;
};

/**
 * 判斷費用說明:有數字 → listed;官網寫明要洽詢 → contact;名單有標 → 照標;
 * 都沒有 → 沿用上次(上次是 notMentioned 時仍標待確認);上次也沒有 → notMentioned,並標成待確認(摘要列出,由人確認後補標記)。
 */
export function computeFeeNote({ fees, noteText, feeHint, franchiseUrl, previous }: FeeNoteInput): {
  note: Brand["feeNote"];
  unconfirmed: boolean;
} {
  const listed = FEE_KEYS.map((key) => fees[key]).find((money) => money !== undefined && isMoneyDisclosed(money));
  if (listed) return { note: { status: "listed", text: null, url: listed.source.url }, unconfirmed: false };
  if (noteText) return { note: { status: "contact", text: noteText.text, url: noteText.url }, unconfirmed: false };
  if (feeHint) return { note: { status: feeHint, text: null, url: franchiseUrl }, unconfirmed: false };
  // 上次的 notMentioned 也可能是當時猜的(沒有標記):照樣列待確認,直到名單補上標記
  if (previous) return { note: previous, unconfirmed: previous.status === "notMentioned" };
  return { note: { status: "notMentioned", text: null, url: franchiseUrl }, unconfirmed: true };
}
