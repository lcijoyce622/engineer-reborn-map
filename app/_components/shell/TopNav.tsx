"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/components/ui/cx";
import { theme } from "@/theme";
import { ROUTES } from "../links";
import { NAV_ITEMS, navIdOf } from "./navItems";

const { shell } = theme.copy;

// 顯示方式不放這裡:關於連結要在手機隱藏(hidden),兩個 display 寫在同一串會互相蓋掉
const TAB = "min-h-9 items-center rounded-pill px-4 type-button-sm transition-[background-color] duration-(--duration-fast) ease-(--ease-enter)";
const TAB_IDLE = "bg-tab text-link shadow-[inset_0_-3px_0_var(--sky-200)] hover:bg-surface active:bg-surface";
const TAB_CURRENT = "gloss-gold text-on-gold";

export function TopNav() {
  const current = navIdOf(usePathname());
  return (
    <nav aria-label={shell.navLabel} className="ml-2 hidden gap-2 md:flex">
      {NAV_ITEMS.filter((item) => item.id !== "about").map((item) => (
        <Link
          key={item.id}
          href={item.href}
          aria-current={item.id === current ? "page" : undefined}
          className={cx(TAB, "inline-flex", item.id === current ? TAB_CURRENT : TAB_IDLE)}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function AboutLink() {
  const isCurrent = navIdOf(usePathname()) === "about";
  return (
    <Link
      href={ROUTES.about}
      aria-current={isCurrent ? "page" : undefined}
      className={cx(TAB, "hidden md:inline-flex", isCurrent ? TAB_CURRENT : TAB_IDLE)}
    >
      {shell.aboutLink}
    </Link>
  );
}
