// 範例頁要展示的 token 清單。class 字串逐字寫出,樣式工具才掃得到。
// 值以 app/globals.css 為準,這裡只列名字和怎麼展示。
import { INDUSTRY_IDS, MONEY_TIER_IDS, theme } from "@/theme";


export type ColorToken = { name: string; group: string; swatchClass: string };
export type ClassToken = { name: string; className: string };

const primitive = (name: string): ColorToken => ({ name, group: "原始色", swatchClass: "" });

export const PRIMITIVE_COLORS: readonly ColorToken[] = [
  "--navy-950", "--navy-900", "--navy-800", "--navy-700", "--slate-600", "--white",
  "--cream-50", "--cream-100", "--cream-200", "--cream-300",
  "--teal-200", "--teal-300", "--teal-400", "--teal-600", "--teal-700", "--teal-800", "--teal-900",
  "--sky-50", "--sky-200", "--sky-500", "--sky-600", "--sea-500",
  "--gold-100", "--gold-200", "--gold-300", "--gold-400", "--gold-500", "--gold-600", "--gold-700", "--gold-800",
  "--brown-900", "--pink-300", "--pink-400", "--pink-500", "--pink-700", "--pink-800",
  "--red-400", "--red-600", "--green-600",
  "--white-a06", "--white-a12", "--white-a20", "--white-a35", "--white-a50", "--white-a67",
  "--navy-a10", "--navy-a15", "--navy-a30", "--navy-a55", "--black-a25",
].map(primitive);

export const SEMANTIC_COLORS: readonly ColorToken[] = [
  { name: "--background-color-page", group: "底色", swatchClass: "bg-page" },
  { name: "--background-color-surface", group: "底色", swatchClass: "bg-surface" },
  { name: "--background-color-surface-sunken", group: "底色", swatchClass: "bg-surface-sunken" },
  { name: "--background-color-surface-dark", group: "底色", swatchClass: "bg-surface-dark" },
  { name: "--background-color-action-primary", group: "底色", swatchClass: "bg-action-primary" },
  { name: "--background-color-action-gold", group: "底色", swatchClass: "bg-action-gold" },
  { name: "--background-color-overlay", group: "底色", swatchClass: "bg-overlay" },
  { name: "--background-color-tab", group: "底色", swatchClass: "bg-tab" },
  { name: "--background-color-ribbon", group: "底色", swatchClass: "bg-ribbon" },
  { name: "--text-color-primary", group: "文字", swatchClass: "text-primary bg-current" },
  { name: "--text-color-secondary", group: "文字", swatchClass: "text-secondary bg-current" },
  { name: "--text-color-inverted", group: "文字", swatchClass: "text-inverted bg-current" },
  { name: "--text-color-on-gold", group: "文字", swatchClass: "text-on-gold bg-current" },
  { name: "--text-color-link", group: "文字", swatchClass: "text-link bg-current" },
  { name: "--text-color-error", group: "文字", swatchClass: "text-error bg-current" },
  { name: "--text-color-ribbon", group: "文字", swatchClass: "text-ribbon bg-current" },
  { name: "--border-color-default", group: "邊框", swatchClass: "bg-surface border-8 border-default" },
  { name: "--border-color-strong", group: "邊框", swatchClass: "bg-surface border-8 border-strong" },
  { name: "--border-color-focus", group: "邊框", swatchClass: "bg-surface border-8 border-focus" },
  { name: "--border-color-focus-on-dark", group: "邊框", swatchClass: "bg-surface-dark border-8 border-focus-on-dark" },
];

export const JOB_COLORS: readonly ColorToken[] = INDUSTRY_IDS.flatMap((id) => [
  { name: `--color-job-${id}`, group: "職業色", swatchClass: "" },
  { name: `--color-job-${id}-edge`, group: "職業色", swatchClass: "" },
]);

export const TIER_COLORS: readonly ColorToken[] = MONEY_TIER_IDS.flatMap((id) => [
  { name: `--color-tier-${id}`, group: "資金門檻色", swatchClass: "" },
  { name: `--color-tier-${id}-edge`, group: "資金門檻色", swatchClass: "" },
]);

export const COLOR_TOKENS: readonly ColorToken[] = [...PRIMITIVE_COLORS, ...SEMANTIC_COLORS, ...JOB_COLORS, ...TIER_COLORS];

export const TYPE_TOKENS: readonly ClassToken[] = [
  { name: "type-display", className: "type-display" },
  { name: "type-heading", className: "type-heading" },
  { name: "type-title", className: "type-title" },
  { name: "type-body", className: "type-body" },
  { name: "type-body-sm", className: "type-body-sm" },
  { name: "type-button", className: "type-button" },
  { name: "type-button-sm", className: "type-button-sm" },
  { name: "type-button-lg", className: "type-button-lg" },
  { name: "type-chip", className: "type-chip" },
  { name: "type-caption", className: "type-caption" },
  { name: "type-money", className: "type-money" },
];

// 只允許這幾格(4px 一格):2、4、8、12、16、24、32、40、48、64、80、96
export const SPACING_TOKENS: readonly ClassToken[] = [
  { name: "spacing-0.5", className: "w-0.5" },
  { name: "spacing-1", className: "w-1" },
  { name: "spacing-2", className: "w-2" },
  { name: "spacing-3", className: "w-3" },
  { name: "spacing-4", className: "w-4" },
  { name: "spacing-6", className: "w-6" },
  { name: "spacing-8", className: "w-8" },
  { name: "spacing-10", className: "w-10" },
  { name: "spacing-12", className: "w-12" },
  { name: "spacing-16", className: "w-16" },
  { name: "spacing-20", className: "w-20" },
  { name: "spacing-24", className: "w-24" },
];

export const RADIUS_TOKENS: readonly ClassToken[] = [
  { name: "--radius-pill", className: "rounded-pill" },
  { name: "--radius-control", className: "rounded-control" },
  { name: "--radius-card", className: "rounded-card" },
  { name: "--radius-panel", className: "rounded-panel" },
  { name: "--radius-dialog", className: "rounded-dialog" },
];

export const SHADOW_TOKENS: readonly ClassToken[] = [
  { name: "--shadow-raised", className: "shadow-raised" },
  { name: "--shadow-overlay", className: "shadow-overlay" },
];

export type MotionToken = { name: string; animationClass: string };

export const MOTION_TOKENS: readonly MotionToken[] = [
  { name: "--duration-fast", animationClass: "motion-safe:animate-[rise-in_var(--duration-fast)_var(--ease-enter)] motion-reduce:animate-[fade-in_var(--duration-fast)_var(--ease-enter)]" },
  { name: "--duration-base", animationClass: "motion-safe:animate-[rise-in_var(--duration-base)_var(--ease-enter)] motion-reduce:animate-[fade-in_var(--duration-base)_var(--ease-enter)]" },
  { name: "--duration-slow", animationClass: "motion-safe:animate-[rise-in_var(--duration-slow)_var(--ease-enter)] motion-reduce:animate-[fade-in_var(--duration-slow)_var(--ease-enter)]" },
];

export const TOKEN_COUNT =
  COLOR_TOKENS.length + TYPE_TOKENS.length + SPACING_TOKENS.length + RADIUS_TOKENS.length + SHADOW_TOKENS.length + MOTION_TOKENS.length;

/** 對比檢查:每組文字 class × 底色 class。large 代表大字或圖形,門檻 3:1;其他 4.5:1 */
export type ContrastPair = { textClass: string; bgClass: string; large: boolean; label: string };

export const CONTRAST_PAIRS: readonly ContrastPair[] = [
  { textClass: "text-primary", bgClass: "bg-page", large: false, label: "內文/頁面底" },
  { textClass: "text-secondary", bgClass: "bg-page", large: false, label: "次要文字/頁面底" },
  { textClass: "text-primary", bgClass: "bg-surface", large: false, label: "內文/卡片底" },
  { textClass: "text-secondary", bgClass: "bg-surface", large: false, label: "次要文字/卡片底" },
  { textClass: "text-link", bgClass: "bg-page", large: false, label: "連結/頁面底" },
  { textClass: "text-error", bgClass: "bg-surface", large: false, label: "錯誤/卡片底" },
  { textClass: "text-inverted", bgClass: "bg-action-primary", large: false, label: "主要按鈕字" },
  { textClass: "text-on-gold", bgClass: "bg-action-gold", large: false, label: "金色按鈕字" },
  { textClass: "text-inverted", bgClass: "bg-surface-dark", large: false, label: "系統提示框字" },
  { textClass: "text-link", bgClass: "bg-tab", large: false, label: "頁籤字" },
  { textClass: "text-ribbon", bgClass: "bg-ribbon", large: false, label: "緞帶字" },
  { textClass: "text-primary", bgClass: "bg-[var(--color-job-drink)]", large: false, label: `職業標籤:${theme.assets.jobs.drink.label}` },
  { textClass: "text-primary", bgClass: "bg-[var(--color-job-fried)]", large: false, label: `職業標籤:${theme.assets.jobs.fried.label}` },
  { textClass: "text-primary", bgClass: "bg-[var(--color-job-fastFood)]", large: false, label: `職業標籤:${theme.assets.jobs.fastFood.label}` },
  { textClass: "text-primary", bgClass: "bg-[var(--color-job-convenience)]", large: false, label: `職業標籤:${theme.assets.jobs.convenience.label}` },
  { textClass: "text-primary", bgClass: "bg-[var(--color-job-eggCake)]", large: false, label: `職業標籤:${theme.assets.jobs.eggCake.label}` },
  { textClass: "text-primary", bgClass: "bg-[var(--color-job-duckHead)]", large: false, label: `職業標籤:${theme.assets.jobs.duckHead.label}` },
  { textClass: "text-primary", bgClass: "bg-[var(--color-job-fruit)]", large: false, label: `職業標籤:${theme.assets.jobs.fruit.label}` },
  { textClass: "text-primary", bgClass: "bg-[var(--color-job-breakfast)]", large: false, label: `職業標籤:${theme.assets.jobs.breakfast.label}` },
  { textClass: "text-primary", bgClass: "bg-[var(--color-job-coffee)]", large: false, label: `職業標籤:${theme.assets.jobs.coffee.label}` },
  { textClass: "text-primary", bgClass: "bg-[var(--color-job-laundry)]", large: false, label: `職業標籤:${theme.assets.jobs.laundry.label}` },
  { textClass: "text-primary", bgClass: "bg-[var(--color-job-braised)]", large: false, label: `職業標籤:${theme.assets.jobs.braised.label}` },
  { textClass: "text-primary", bgClass: "bg-[var(--color-job-bento)]", large: false, label: `職業標籤:${theme.assets.jobs.bento.label}` },
  { textClass: "text-primary", bgClass: "bg-[var(--color-job-noodles)]", large: false, label: `職業標籤:${theme.assets.jobs.noodles.label}` },
  { textClass: "text-primary", bgClass: "bg-[var(--color-job-dessert)]", large: false, label: `職業標籤:${theme.assets.jobs.dessert.label}` },
  { textClass: "text-primary", bgClass: "bg-[var(--color-job-hotpot)]", large: false, label: `職業標籤:${theme.assets.jobs.hotpot.label}` },
  { textClass: "text-primary", bgClass: "bg-[var(--color-job-education)]", large: false, label: `職業標籤:${theme.assets.jobs.education.label}` },
  { textClass: "text-primary", bgClass: "bg-[var(--color-job-beauty)]", large: false, label: `職業標籤:${theme.assets.jobs.beauty.label}` },
  { textClass: "text-primary", bgClass: "bg-[var(--color-job-fitness)]", large: false, label: `職業標籤:${theme.assets.jobs.fitness.label}` },
  { textClass: "text-primary", bgClass: "bg-[var(--color-tier-severance)]", large: false, label: `門檻標籤:${theme.assets.tiers.severance.label}` },
  { textClass: "text-primary", bgClass: "bg-[var(--color-tier-savings)]", large: false, label: `門檻標籤:${theme.assets.tiers.savings.label}` },
  { textClass: "text-primary", bgClass: "bg-[var(--color-tier-pension)]", large: false, label: `門檻標籤:${theme.assets.tiers.pension.label}` },
  { textClass: "text-primary", bgClass: "bg-[var(--color-tier-richDad)]", large: false, label: `門檻標籤:${theme.assets.tiers.richDad.label}` },
  { textClass: "text-primary", bgClass: "bg-[var(--color-tier-secret)]", large: false, label: `門檻標籤:${theme.assets.tiers.secret.label}` },
  { textClass: "text-[var(--navy-900)]", bgClass: "bg-page", large: true, label: "焦點框(圖形 3:1)" },
  { textClass: "text-[var(--gold-300)]", bgClass: "bg-surface-dark", large: true, label: "深色底焦點框(圖形 3:1)" },
];
