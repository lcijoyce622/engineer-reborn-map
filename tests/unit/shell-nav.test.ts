import { expect, test } from "vitest";
import { navIdOf } from "../../app/_components/shell/navItems";

test("STATE-01 網址對到哪個分頁", () => {
  expect(navIdOf("/")).toBe("map");
  expect(navIdOf("/list")).toBe("list");
  expect(navIdOf("/list/")).toBe("list");
  expect(navIdOf("/about")).toBe("about");
  expect(navIdOf("/about/")).toBe("about");
  expect(navIdOf("/design/")).toBeNull();
  expect(navIdOf("/brands/pearl-lab/")).toBeNull();
  expect(navIdOf("/listing/")).toBeNull();
});
