/** 金額整理:把官網上的「80～120 萬」「35 萬起」「每月 3,000 元」這類文字轉成 Money(單位:元)。 */
import { YUAN_PER_WAN } from "@/lib/brands/constants";
import type { Money, MoneyValue } from "@/lib/brands/types";

const NUMBER = /(\d+(?:\.\d+)?)\s*(萬)?/g;
const RANGE_SEPARATOR = /^\s*[～~\-–至]\s*$/;
const FULL_WIDTH_DIGIT = /[０-９]/g;

/** 全形數字換成半形(地址、金額共用) */
export function toHalfWidthDigits(text: string): string {
  return text.replace(FULL_WIDTH_DIGIT, (d) => String(d.charCodeAt(0) - 0xff10));
}

function normalize(raw: string): string {
  return toHalfWidthDigits(raw)
    .replace(/NT\$|\$|,|，/g, "")
    .replace(/萬元/g, "萬")
    .replace(/元/g, "");
}

/** 官網寫「免」的金額記成 0 元,原文保留 */
export function free(raw: string, period: Money["period"]): MoneyValue {
  return { raw, min: 0, max: 0, period };
}

/** 把一段金額文字轉成 Money;period 是預設週期,文字寫「每月」「/月」就改成 monthly;看不懂的保留原文 */
export function parseMoney(raw: string, period: Money["period"]): MoneyValue {
  const text = normalize(raw);
  const unknown: MoneyValue = { raw, min: null, max: null, period };
  const matches = [...text.matchAll(NUMBER)];
  if (matches.length === 0 || matches.length > 2) return unknown;
  if (matches.length === 2) {
    const between = text.slice(matches[0].index + matches[0][0].length, matches[1].index);
    if (!RANGE_SEPARATOR.test(between)) return unknown;
  }

  // 範圍只有後面寫「萬」、前面的數字又不比後面大時,前面的數字也算萬(80～120 萬;30000～5萬 不套)
  const last = matches[matches.length - 1];
  const wanForFirst = matches.length === 2 && last[2] !== undefined && Number(matches[0][1]) <= Number(last[1]);
  const values = matches.map((m, i) => Math.round(Number(m[1]) * (m[2] !== undefined || (i === 0 && wanForFirst) ? YUAN_PER_WAN : 1)));
  const resolvedPeriod = /每月|\/月/.test(text) ? "monthly" : period;

  if (values.length === 2) return { raw, min: values[0], max: values[1], period: resolvedPeriod };
  if (/起|以上/.test(text)) return { raw, min: values[0], max: null, period: resolvedPeriod };
  if (/最高|以內/.test(text)) return { raw, min: null, max: values[0], period: resolvedPeriod };
  return { raw, min: values[0], max: values[0], period: resolvedPeriod };
}

const CASH_OPTION = /現金\s*(\d+(?:\.\d+)?)\s*萬/;

/** 「現金 60 萬或價值 150 萬不動產」這類擇一的擔保:parseMoney 看不懂時取現金那個金額,原文照留 */
export function parseCashOption(raw: string, period: Money["period"]): MoneyValue {
  const parsed = parseMoney(raw, period);
  if (parsed.min !== null || parsed.max !== null) return parsed;
  const cash = CASH_OPTION.exec(toHalfWidthDigits(raw));
  if (!cash) return parsed;
  const amount = Math.round(Number(cash[1]) * YUAN_PER_WAN);
  return { raw, min: amount, max: amount, period };
}
