"use client";

import { useSyncExternalStore } from "react";

/** 跟 Tailwind md(768px)相反:767px 以下是手機版 */
const QUERY = "(max-width: 767px)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/** 伺服器端(打包時)一律回 false */
export function useIsMobile(): boolean {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
}
