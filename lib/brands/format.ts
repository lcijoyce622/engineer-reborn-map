/** 顯示用格式:金額、數量、日期(docs/tech-v1.md「共用接口」)。文字都從 constants 取。 */
import { AREA_TEXT, DISPLAY_TIME_ZONE, EMPTY_VALUE_TEXT, MONEY_TEXT, STORE_TEXT, YUAN_PER_WAN } from "./constants";
import type { Brand, Money } from "./types";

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

/** 有沒有公開金額(min 或 max 有一個就算);畫面用它決定「未公開」要不要用次要色 */
export function isMoneyDisclosed(money: Pick<Money, "min" | "max"> | undefined): boolean {
  return money !== undefined && (money.min !== null || money.max !== null);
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

/** 「直營 5／加盟 40」;只有一邊就只顯示那一邊;都沒公開顯示「—」 */
export function formatStoreCount({ direct, franchise }: Brand["storeCount"]): string {
  const parts: string[] = [];
  if (direct !== null) parts.push(`${STORE_TEXT.direct} ${COUNT_FORMAT.format(direct)}`);
  if (franchise !== null) parts.push(`${STORE_TEXT.franchise} ${COUNT_FORMAT.format(franchise)}`);
  return parts.length > 0 ? parts.join(STORE_TEXT.separator) : EMPTY_VALUE_TEXT;
}

/** 「10–20 坪」「10 坪起」「最高 20 坪」「8 坪」 */
export function formatArea({ min, max }: NonNullable<Brand["areaPing"]>): string {
  const unit = AREA_TEXT.ping;
  if (min !== null && max !== null) {
    if (min === max) return `${COUNT_FORMAT.format(min)} ${unit}`;
    return `${COUNT_FORMAT.format(min)}${MONEY_TEXT.rangeSeparator}${COUNT_FORMAT.format(max)} ${unit}`;
  }
  if (min !== null) return `${COUNT_FORMAT.format(min)} ${unit}${MONEY_TEXT.from}`;
  if (max !== null) return `${MONEY_TEXT.upTo} ${COUNT_FORMAT.format(max)} ${unit}`;
  return EMPTY_VALUE_TEXT;
}
