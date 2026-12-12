import { describe, expect, it } from "vitest";
import humor from "../../docs/humor.md?raw";
import { INDUSTRY_IDS, MONEY_TIER_IDS, theme } from "../../theme";

describe("主題素材對照表", () => {
  it("UNIT-01 每個職業和門檻都有名稱、圖示、顏色變數", () => {
    expect(Object.keys(theme.assets.jobs).sort()).toEqual([...INDUSTRY_IDS].sort());
    expect(INDUSTRY_IDS).toHaveLength(18);
    for (const id of INDUSTRY_IDS) {
      const job = theme.assets.jobs[id];
      expect(job.label).not.toBe("");
      expect(job.icon).toBe(`/theme/default/jobs/${id}.webp`);
      expect(job.colorVar).toBe(`--color-job-${id}`);
      expect(job.edgeVar).toBe(`--color-job-${id}-edge`);
    }
    expect(Object.keys(theme.assets.tiers).sort()).toEqual([...MONEY_TIER_IDS].sort());
    expect(MONEY_TIER_IDS).toHaveLength(5);
    for (const id of MONEY_TIER_IDS) {
      const tier = theme.assets.tiers[id];
      expect(tier.label).not.toBe("");
      expect(tier.icon).toBe(`/theme/default/tiers/${id}.webp`);
      expect(tier.colorVar).toBe(`--color-tier-${id}`);
      expect(tier.edgeVar).toBe(`--color-tier-${id}-edge`);
    }
  });

  it("UNIT-02 文案都有值,開場照原文", () => {
    const values = Object.values(theme.copy).flatMap((group) => (Array.isArray(group) ? group : Object.values(group)));
    expect(values.length).toBeGreaterThan(0);
    for (const value of values) {
      expect(typeof value).toBe("string");
      expect(value).not.toBe("");
    }
    expect(theme.copy.intro.title).toBe("你已被 AI 取代。");
    expect(theme.copy.intro.body).toBe("偵測到可轉生的職業 {count} 種。是否接受轉生?");
    expect(theme.copy.intro.accept).toBe("是");
  });

  it("UNIT-06 文案跟 docs/humor.md 一字不差", () => {
    const paragraph = (title: string) => {
      const match = humor.match(new RegExp(`\\*\\*${title}\\*\\*:(.+)`));
      if (!match) throw new Error(`docs/humor.md 找不到「${title}」`);
      return match[1].trim();
    };
    const { copy } = theme;
    expect(copy.intro.body).toBe("偵測到可轉生的職業 {count} 種。是否接受轉生?");
    expect(copy.empty.body).toBe(paragraph("空結果"));
    expect(copy.mapError.body).toBe(paragraph("地圖錯誤"));
    expect(copy.notFound.body).toBe(paragraph("404"));
    expect(copy.easterEggs).toEqual(["先 Ctrl+C 一間店再說", "從寫 for 迴圈改成炸雞排迴圈", "這不是 bug,是新職業的隱藏功能"]);
  });
});
