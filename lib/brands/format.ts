/** 顯示用格式:金額、數量、日期(docs/tech-v1.md「共用接口」)。文字都從 constants 取。 */
import { DISPLAY_TIME_ZONE, EMPTY_VALUE_TEXT, MONEY_TEXT, YUAN_PER_WAN } from "./constants";
import type { Money } from "./types";

const WAN_FORMAT = new Intl.NumberFormat("zh-TW", { maximumFractionDigits: 1 });
const YUAN_FORMAT = new Intl.NumberFormat("zh-TW", { maximumFractionDigits: 0 });
const COUNT_FORMAT = new Intl.NumberFormat("zh-TW");
const DATE_FORMAT = new Intl.DateTimeFormat("en-CA", {
  timeZone: DISPLAY_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

type Amount = { number: string; unit: string };

function amountOf(value: number): Amount {
  if (value >= YUAN_PER_WAN) return { number: WAN_FORMAT.format(value / YUAN_PER_WAN), unit: MONEY_TEXT.wan };
  return { number: YUAN_FORMAT.format(value), unit: MONEY_TEXT.yuan };
}

const withUnit = (a: Amount) => `${a.number} ${a.unit}`;

function formatRange(min: number | null, max: number | null): string {
  if (min !== null && max !== null) {
    if (min === max) return withUnit(amountOf(min));
    const a = amountOf(min);
    const b = amountOf(max);
    if (a.unit === b.unit) return `${a.number}${MONEY_TEXT.rangeSeparator}${withUnit(b)}`;
    return `${withUnit(a)}${MONEY_TEXT.rangeSeparator}${withUnit(b)}`;
  }
  if (min !== null) return `${withUnit(amountOf(min))}${MONEY_TEXT.from}`;
  if (max !== null) return `${MONEY_TEXT.upTo} ${withUnit(amountOf(max))}`;
  return MONEY_TEXT.unknown;
}

export function formatMoney(money: Money | undefined): string {
  if (!money || (money.min === null && money.max === null)) return MONEY_TEXT.unknown;
  const text = formatRange(money.min, money.max);
  return money.period === "monthly" ? `${MONEY_TEXT.monthly} ${text}` : text;
}

export function formatCount(value: number | null): string {
  return value === null ? EMPTY_VALUE_TEXT : COUNT_FORMAT.format(value);
}

/** ISO 時間 → 台灣時間的 YYYY-MM-DD;不是日期就丟 RangeError(打包時讓錯誤浮出來) */
export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) throw new RangeError(`不是合法的時間:${iso}`);
  const parts = Object.fromEntries(DATE_FORMAT.formatToParts(date).map((p) => [p.type, p.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}
