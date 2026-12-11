import { describe, expect, test } from "vitest";
import { crawlDelayOf, parseRobots, robotsAllows } from "../../crawler/robots";

const allows = (text: string, path: string) => robotsAllows(parseRobots(text), path);

describe("UNIT-03 robots 解析", () => {
  test("空檔允許所有路徑,沒有 Crawl-delay", () => {
    const rules = parseRobots("");
    expect(robotsAllows(rules, "/join")).toBe(true);
    expect(crawlDelayOf(rules)).toBe(0);
  });

  test("Disallow 的前綴擋住,其他路徑允許", () => {
    const text = "User-agent: *\nDisallow: /join";
    expect(allows(text, "/join/form")).toBe(false);
    expect(allows(text, "/about")).toBe(true);
  });

  test("空的 Disallow 等於全部允許", () => {
    expect(allows("User-agent: *\nDisallow:", "/join")).toBe(true);
  });

  test("最長前綴決定", () => {
    const text = "User-agent: *\nDisallow: /a\nAllow: /a/b";
    expect(allows(text, "/a/b/c")).toBe(true);
    expect(allows(text, "/a/x")).toBe(false);
  });

  test("同長的 Allow 勝過 Disallow", () => {
    expect(allows("User-agent: *\nDisallow: /a\nAllow: /a", "/a/x")).toBe(true);
  });

  test("有本站專屬群組(不分大小寫)就只用它,不看 *", () => {
    const text = [
      "User-agent: *",
      "Disallow: /",
      "Crawl-delay: 5",
      "",
      "User-agent: Engineer-Reborn-Map-Crawler",
      "Allow: /",
      "Disallow: /private",
      "Crawl-delay: 20",
    ].join("\n");
    const rules = parseRobots(text);
    expect(robotsAllows(rules, "/join")).toBe(true);
    expect(robotsAllows(rules, "/private/x")).toBe(false);
    expect(crawlDelayOf(rules)).toBe(20);
  });

  test("沒有專屬群組就用 *,Crawl-delay 取 * 的秒數", () => {
    const text = "User-agent: googlebot\nDisallow: /\n\nUser-agent: *\nDisallow: /x\nCrawl-delay: 5";
    const rules = parseRobots(text);
    expect(robotsAllows(rules, "/join")).toBe(true);
    expect(robotsAllows(rules, "/x/1")).toBe(false);
    expect(crawlDelayOf(rules)).toBe(5);
  });
});
