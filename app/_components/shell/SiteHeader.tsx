import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { theme } from "@/theme";
import { ROUTES } from "../links";
import { AboutLink, TopNav } from "./TopNav";

const { shell } = theme.copy;

export function SiteHeader({ dataDate }: { dataDate: string }) {
  return (
    <header className="relative z-10 flex h-13 items-center gap-3 border-b-4 border-[var(--sky-200)] bg-linear-to-r from-(--gradient-topbar-from) to-(--gradient-topbar-to) px-3 md:h-16 md:px-6">
      <Link href={ROUTES.map} className="flex min-h-11 items-center gap-2 rounded-control text-inverted type-title [text-shadow:0_2px_0_var(--sky-600)] md:type-heading">
        <Icon src={theme.assets.logo} alt="" width={36} className="size-7 md:size-9" />
        <span className="md:hidden">{shell.siteNameShort}</span>
        <span className="hidden md:inline">{shell.siteName}</span>
      </Link>
      <TopNav />
      <p data-shell="data-date" className="ml-auto hidden rounded-pill bg-tab px-4 py-1 type-chip text-link tabular-nums shadow-[inset_0_-3px_0_var(--sky-200)] md:block">
        {shell.dataUpdated}
        {dataDate}
      </p>
      <AboutLink />
    </header>
  );
}
