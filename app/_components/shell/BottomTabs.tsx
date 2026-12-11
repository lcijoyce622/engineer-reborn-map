"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { cx } from "@/components/ui/cx";
import { theme } from "@/theme";
import { NAV_ITEMS, navIdOf } from "./navItems";

const { shell } = theme.copy;

// 層級 45:在詳細面板(40)和它的遮罩(30)上面,面板的陰影不會蓋到分頁;整頁的彈窗(50)仍蓋過分頁
export function BottomTabs() {
  const current = navIdOf(usePathname());
  return (
    <nav aria-label={shell.tabsLabel} className="fixed inset-x-0 bottom-0 z-[45] flex h-16 border-t-2 border-default bg-surface md:hidden">
      {NAV_ITEMS.map((item) => (
        <Link
          key={item.id}
          href={item.href}
          aria-current={item.id === current ? "page" : undefined}
          className={cx("flex flex-1 flex-col items-center justify-center gap-0.5 type-caption", item.id === current ? "text-link" : "text-secondary")}
        >
          <Icon src={item.icon} alt="" width={24} />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
