/** robots.txt 解析(RFC 9309):只解析文字、不打網路;本站專屬群組優先,沒有才用 *,最長前綴決定。 */
import { CRAWLER_NAME } from "./config";

type Rule = { allow: boolean; path: string };
type Group = { agents: string[]; rules: Rule[]; delay: number };

/** 解析後實際適用於本爬蟲的規則 */
export type RobotsRules = { rules: Rule[]; delay: number };

function splitGroups(text: string): Group[] {
  const groups: Group[] = [];
  let current: Group | null = null;
  let lastWasAgent = false;
  for (const raw of text.split(/\r?\n/)) {
    const match = raw.replace(/#.*/, "").trim().match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!match) continue;
    const key = match[1].toLowerCase();
    const value = match[2];
    if (key === "user-agent") {
      if (!lastWasAgent || current === null) {
        current = { agents: [], rules: [], delay: 0 };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
      continue;
    }
    lastWasAgent = false;
    if (current === null) continue;
    if (key === "allow" || key === "disallow") current.rules.push({ allow: key === "allow", path: value });
    if (key === "crawl-delay") current.delay = Number(value) || 0;
  }
  return groups;
}

/** 有本站專屬群組(不分大小寫)就只用它,沒有才用 *;同名的多個群組合併 */
export function parseRobots(text: string): RobotsRules {
  const groups = splitGroups(text);
  const mine = groups.filter((g) => g.agents.includes(CRAWLER_NAME.toLowerCase()));
  const used = mine.length > 0 ? mine : groups.filter((g) => g.agents.includes("*"));
  return {
    rules: used.flatMap((g) => g.rules),
    delay: Math.max(0, ...used.map((g) => g.delay)),
  };
}

function patternOf(path: string): RegExp {
  const escaped = path.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
  return new RegExp(`^${escaped.replace(/\\\$$/, "$")}`);
}

/** 這個路徑能不能抓:最長前綴決定,同長時 Allow 勝;沒有規則符合就允許 */
export function robotsAllows(robots: RobotsRules, path: string): boolean {
  let best: { length: number; allow: boolean } | null = null;
  for (const rule of robots.rules) {
    if (rule.path === "" || !patternOf(rule.path).test(path)) continue;
    const length = rule.path.length;
    if (best === null || length > best.length || (length === best.length && rule.allow)) {
      best = { length, allow: rule.allow };
    }
  }
  return best === null ? true : best.allow;
}

/** Crawl-delay(秒);沒寫是 0 */
export function crawlDelayOf(robots: RobotsRules): number {
  return robots.delay;
}
