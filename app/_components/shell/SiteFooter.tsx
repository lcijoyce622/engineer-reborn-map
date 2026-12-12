import { cx } from "@/components/ui/cx";
import { theme } from "@/theme";
import { EXTERNAL_LINKS, TEXT_LINK_CLASS } from "../links";
import { FooterEasterEgg } from "./FooterEasterEgg";
import { ReplayIntroButton } from "./ReplayIntroButton";

const { shell } = theme.copy;

// 頁尾連結是獨立可按的項目,手機至少 44px(跟 Button sm 同一套高度)
const LINK = cx(TEXT_LINK_CLASS, "inline-flex min-h-11 items-center sm:min-h-8");

export function SiteFooter({ dataDate }: { dataDate: string }) {
  return (
    <footer className="border-t-2 border-default bg-surface px-4 py-6 md:px-6">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 type-body-sm text-secondary">
        <p data-shell="footer-date" className="tabular-nums md:hidden">
          {shell.dataUpdated}
          {dataDate}
        </p>
        <ReplayIntroButton />
        <a href={EXTERNAL_LINKS.osmCopyright} target="_blank" rel="noopener noreferrer" className={LINK}>
          {shell.osmCredit}
        </a>
        <a href={EXTERNAL_LINKS.sourceCode} target="_blank" rel="noopener noreferrer" className={LINK}>
          {shell.sourceCode}
        </a>
        <FooterEasterEgg />
      </div>
    </footer>
  );
}
