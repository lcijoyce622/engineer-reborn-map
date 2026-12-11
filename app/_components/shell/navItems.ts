import { theme } from "@/theme";
import { ROUTES } from "../links";

export type NavId = keyof typeof ROUTES;

export type NavItem = { id: NavId; href: string; label: string; icon: string };

const { shell } = theme.copy;
export const NAV_ITEMS: readonly NavItem[] = [
  { id: "map", href: ROUTES.map, label: shell.navMap, icon: theme.assets.logo },
  { id: "list", href: ROUTES.list, label: shell.navList, icon: theme.assets.ui.swords },
  { id: "about", href: ROUTES.about, label: shell.navAbout, icon: theme.assets.ui.sparkle },
];

const trimSlash = (path: string) => path.replace(/\/+$/, "") || "/";

/** 網址路徑 → 目前在哪個分頁;不屬於三個分頁的(設計範例頁、品牌頁)回 null */
export function navIdOf(pathname: string): NavId | null {
  const path = trimSlash(pathname);
  return (Object.keys(ROUTES) as NavId[]).find((id) => trimSlash(ROUTES[id]) === path) ?? null;
}

/** 手機底部分頁的高度(`BottomTabs` 的 `h-16`);手機詳細面板的底邊停在它上方 */
export const BOTTOM_TABS_HEIGHT = "4rem";
