import { afterEach, describe, expect, it, vi } from "vitest";
import { INTRO_SEEN_KEY, markIntroSeen, readIntroSeen } from "../../app/_components/intro/introSeen";
import { nextIntroStatus, type IntroEvent, type IntroStatus } from "../../app/_components/intro/introStatus";
import { pickIndex } from "../../app/_components/shell/easterEgg";

/** 假的 localStorage:getItem 回傳指定值;可指定哪個方法丟錯 */
function stubStorage(options: { value?: string | null; throwOn?: "getItem" | "setItem" } = {}) {
  const store = new Map<string, string>();
  if (options.value !== undefined && options.value !== null) store.set(INTRO_SEEN_KEY, options.value);
  const localStorage = {
    getItem: (key: string) => {
      if (options.throwOn === "getItem") throw new DOMException("blocked", "SecurityError");
      return store.get(key) ?? null;
    },
    setItem: (key: string, value: string) => {
      if (options.throwOn === "setItem") throw new DOMException("blocked", "SecurityError");
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  };
  vi.stubGlobal("window", { localStorage });
  return store;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("看過開場的讀寫", () => {
  it("UNIT-03 正常時寫入後讀回 true", () => {
    stubStorage();
    expect(readIntroSeen()).toBe(false);
    markIntroSeen();
    expect(readIntroSeen()).toBe(true);
  });

  it("UNIT-03 getItem 丟錯回 false", () => {
    stubStorage({ throwOn: "getItem" });
    expect(readIntroSeen()).toBe(false);
  });

  it("UNIT-03 setItem 丟錯不丟出", () => {
    stubStorage({ throwOn: "setItem" });
    expect(() => markIntroSeen()).not.toThrow();
  });

  it("UNIT-03 ERR-03 紀錄值只有 \"1\" 算看過", () => {
    stubStorage({ value: null });
    expect(readIntroSeen()).toBe(false);
    stubStorage({ value: "1" });
    expect(readIntroSeen()).toBe(true);
    stubStorage({ value: "0" });
    expect(readIntroSeen()).toBe(false);
    stubStorage({ value: "true" });
    expect(readIntroSeen()).toBe(false);
  });
});

describe("開場狀態", () => {
  it("UNIT-04 STATE-01 狀態 × 事件", () => {
    const cases: [IntroStatus, IntroEvent, IntroStatus][] = [
      ["checking", "seen", "dismissed"],
      ["checking", "unseen", "unseen"],
      ["unseen", "reveal", "showing"],
      ["showing", "dismiss", "dismissed"],
      ["dismissed", "seen", "dismissed"],
      ["dismissed", "unseen", "dismissed"],
      ["dismissed", "reveal", "dismissed"],
      ["dismissed", "dismiss", "dismissed"],
      ["checking", "reveal", "checking"],
      ["checking", "dismiss", "checking"],
      ["unseen", "seen", "unseen"],
      ["showing", "seen", "showing"],
    ];
    for (const [status, event, expected] of cases) {
      expect(nextIntroStatus(status, event), `${status} + ${event}`).toBe(expected);
    }
  });
});

describe("頁尾彩蛋挑句", () => {
  it("UNIT-05 pickIndex", () => {
    expect(pickIndex(0, 3)).toBe(0);
    expect(pickIndex(0.5, 3)).toBe(1);
    expect(pickIndex(0.9999, 3)).toBe(2);
    expect(pickIndex(1, 3)).toBe(2);
    expect(pickIndex(0.5, 0)).toBe(0);
  });
});
