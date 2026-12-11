import { describe, expect, test } from "vitest";
import { parseArgs } from "../../crawler/args";

const IDS = ["a", "b", "c"];
const errorMessage = (argv: string[]) => {
  const result = parseArgs(argv, IDS);
  return result.status === "error" ? result.error.message : null;
};

describe("ERR-13 --only 給錯 → 不抓、結束碼 1", () => {
  test("品牌 id 不在名單", () => {
    expect(errorMessage(["--only", "nope"])).toBe("名單裡沒有這個品牌:nope");
  });

  test("--only 後面沒有 id", () => {
    expect(errorMessage(["--only"])).toBe("--only 後面要接品牌 id");
  });

  test("--only 給兩次", () => {
    expect(errorMessage(["--only", "a", "--only", "b"])).toBe("--only 只能給一個品牌");
  });

  test("不認得的參數", () => {
    expect(errorMessage(["--help"])).toBe("不認得的參數:--help");
  });

  test("正確的參數:有給 id 回 only,沒給回 null", () => {
    expect(parseArgs(["--only", "b"], IDS)).toEqual({ status: "ok", value: { only: "b" } });
    expect(parseArgs([], IDS)).toEqual({ status: "ok", value: { only: null } });
  });
});
