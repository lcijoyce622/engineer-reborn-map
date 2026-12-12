"use client";

import { useSyncExternalStore } from "react";
import { theme } from "@/theme";
import { pickIndex } from "./easterEgg";

const eggs = theme.copy.easterEggs;

/** 這次打開網站挑中的那一句;同一次瀏覽換頁不換句 */
let clientIndex: number | null = null;

const subscribe = () => () => {};
const getSnapshot = () => (clientIndex ??= pickIndex(Math.random(), eggs.length));
/** 打包時一律第一句 */
const getServerSnapshot = () => 0;

/** 頁尾小字彩蛋:進到瀏覽器後隨機換一句(docs/humor.md「小字、彩蛋」) */
export function FooterEasterEgg() {
  const index = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  // 手機自己一行;768px 以上跟連結同一列靠右,頁尾高度不變(電腦版頁面高度扣掉了頁尾,docs/pitfalls.md)
  return (
    <p data-shell="easter-egg" className="w-full type-caption text-secondary md:ml-auto md:w-auto">
      {eggs[index]}
    </p>
  );
}
