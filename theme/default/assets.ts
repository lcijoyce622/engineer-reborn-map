import type { ThemeAssets } from "../types";

// 圖片放 public/theme/default/,規格見 design/references/T-002-icon-prompts.md。
// 顏色變數名要逐字寫出,不用樣板字串拼:樣式工具只認得原始碼裡寫完整的名字。
const BASE = "/theme/default";

export const assets: ThemeAssets = {
  jobs: {
    drink: { label: "珍奶鍊金術師", icon: `${BASE}/jobs/drink.webp`, colorVar: "--color-job-drink", edgeVar: "--color-job-drink-edge" },
    fried: { label: "炸物狂戰士", icon: `${BASE}/jobs/fried.webp`, colorVar: "--color-job-fried", edgeVar: "--color-job-fried-edge" },
    fastFood: { label: "漢堡聖騎士", icon: `${BASE}/jobs/fastFood.webp`, colorVar: "--color-job-fastFood", edgeVar: "--color-job-fastFood-edge" },
    convenience: { label: "二十四小時守門人", icon: `${BASE}/jobs/convenience.webp`, colorVar: "--color-job-convenience", edgeVar: "--color-job-convenience-edge" },
    eggCake: { label: "模具鑄造師", icon: `${BASE}/jobs/eggCake.webp`, colorVar: "--color-job-eggCake", edgeVar: "--color-job-eggCake-edge" },
    duckHead: { label: "滷炸雙修道士", icon: `${BASE}/jobs/duckHead.webp`, colorVar: "--color-job-duckHead", edgeVar: "--color-job-duckHead-edge" },
    fruit: { label: "果實德魯伊", icon: `${BASE}/jobs/fruit.webp`, colorVar: "--color-job-fruit", edgeVar: "--color-job-fruit-edge" },
    breakfast: { label: "晨曦召喚師", icon: `${BASE}/jobs/breakfast.webp`, colorVar: "--color-job-breakfast", edgeVar: "--color-job-breakfast-edge" },
    coffee: { label: "手沖吟遊詩人", icon: `${BASE}/jobs/coffee.webp`, colorVar: "--color-job-coffee", edgeVar: "--color-job-coffee-edge" },
    laundry: { label: "無人值守魔導士", icon: `${BASE}/jobs/laundry.webp`, colorVar: "--color-job-laundry", edgeVar: "--color-job-laundry-edge" },
    braised: { label: "滷鍋煉藥師", icon: `${BASE}/jobs/braised.webp`, colorVar: "--color-job-braised", edgeVar: "--color-job-braised-edge" },
    bento: { label: "夾菜盾衛", icon: `${BASE}/jobs/bento.webp`, colorVar: "--color-job-bento", edgeVar: "--color-job-bento-edge" },
    noodles: { label: "拉麵武僧", icon: `${BASE}/jobs/noodles.webp`, colorVar: "--color-job-noodles", edgeVar: "--color-job-noodles-edge" },
    dessert: { label: "糖霜魔女", icon: `${BASE}/jobs/dessert.webp`, colorVar: "--color-job-dessert", edgeVar: "--color-job-dessert-edge" },
    hotpot: { label: "沸騰元素使", icon: `${BASE}/jobs/hotpot.webp`, colorVar: "--color-job-hotpot", edgeVar: "--color-job-hotpot-edge" },
    education: { label: "黑板賢者", icon: `${BASE}/jobs/education.webp`, colorVar: "--color-job-education", edgeVar: "--color-job-education-edge" },
    beauty: { label: "剪刀刺客", icon: `${BASE}/jobs/beauty.webp`, colorVar: "--color-job-beauty", edgeVar: "--color-job-beauty-edge" },
    fitness: { label: "鐵塊格鬥家", icon: `${BASE}/jobs/fitness.webp`, colorVar: "--color-job-fitness", edgeVar: "--color-job-fitness-edge" },
  },
  tiers: {
    severance: { label: "遣散費就夠", icon: `${BASE}/tiers/severance.webp`, colorVar: "--color-tier-severance", edgeVar: "--color-tier-severance-edge" },
    savings: { label: "要動到存款", icon: `${BASE}/tiers/savings.webp`, colorVar: "--color-tier-savings", edgeVar: "--color-tier-savings-edge" },
    pension: { label: "要動到退休金", icon: `${BASE}/tiers/pension.webp`, colorVar: "--color-tier-pension", edgeVar: "--color-tier-pension-edge" },
    richDad: { label: "需要富爸爸天賦", icon: `${BASE}/tiers/richDad.webp`, colorVar: "--color-tier-richDad", edgeVar: "--color-tier-richDad-edge" },
    secret: { label: "大人的祕密", icon: `${BASE}/tiers/secret.webp`, colorVar: "--color-tier-secret", edgeVar: "--color-tier-secret-edge" },
  },
  ui: {
    starFace: `${BASE}/ui/star-face.webp`,
    star: `${BASE}/ui/star.webp`,
    medallion: `${BASE}/ui/medallion.webp`,
    crown: `${BASE}/ui/crown.webp`,
    coin: `${BASE}/ui/coin.webp`,
    sparkle: `${BASE}/ui/sparkle.webp`,
    swords: `${BASE}/ui/swords.webp`,
    moneyBag: `${BASE}/ui/money-bag.webp`,
  },
  hero: `${BASE}/intro/hero.webp`,
  logo: `${BASE}/brand/logo.webp`,
};
