import { describe, expect, it } from "vitest";
import { nextMapStatus, type MapStatus, type MapTileEvent } from "../../app/_components/map/mapStatus";

describe("nextMapStatus(STATE-03)", () => {
  const cases: [MapStatus, MapTileEvent, MapStatus][] = [
    ["loading", { type: "tileload" }, "ready"],
    ["loading", { type: "settled", loadedCount: 0 }, "failed"],
    ["loading", { type: "settled", loadedCount: 3 }, "ready"],
    ["ready", { type: "settled", loadedCount: 0 }, "ready"],
    ["failed", { type: "tileload" }, "failed"],
  ];
  it.each(cases)("%s + %j → %s", (status, event, expected) => {
    expect(nextMapStatus(status, event)).toBe(expected);
  });
});
