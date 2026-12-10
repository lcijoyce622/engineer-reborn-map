import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "./cx";

export type CardProps = Omit<HTMLAttributes<HTMLElement>, "onClick"> & {
  /** 左上角緞帶上的字;不給就沒有緞帶 */
  ribbon?: ReactNode;
  /** 可以點:根元素改成 button,有滑過、按下、選取、停用 */
  interactive?: boolean;
  selected?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  children: ReactNode;
};

const FRAME =
  "relative flex flex-col gap-2 rounded-card bg-surface p-4 text-left text-primary " +
  "shadow-[inset_0_0_0_5px_var(--pink-400),0_6px_0_var(--pink-500),var(--shadow-raised)]";

const INTERACTIVE =
  "transition-[filter,box-shadow] duration-(--duration-fast) ease-(--ease-enter) " +
  "enabled:hover:shadow-[inset_0_0_0_5px_var(--pink-500),0_6px_0_var(--pink-700),var(--shadow-raised)] " +
  "data-[preview=hover]:shadow-[inset_0_0_0_5px_var(--pink-500),0_6px_0_var(--pink-700),var(--shadow-raised)] " +
  "enabled:active:brightness-95 data-[preview=active]:brightness-95 " +
  "aria-pressed:shadow-[inset_0_0_0_5px_var(--gold-400),0_6px_0_var(--gold-600),0_0_0_4px_var(--gold-200)] " +
  "disabled:cursor-not-allowed disabled:opacity-50 disabled:saturate-50";

function Ribbon({ children }: { children: ReactNode }) {
  return (
    <span className="absolute top-3 -left-3 block">
      <span className="block bg-ribbon py-1 pr-8 pl-4 type-chip text-ribbon [clip-path:polygon(0_0,100%_0,calc(100%-14px)_50%,100%_100%,0_100%)]">
        {children}
      </span>
      {/* 緞帶摺到卡片後面的那一角 */}
      <span aria-hidden className="absolute top-full left-0 block border-t-8 border-l-12 border-t-[var(--pink-800)] border-l-transparent" />
    </span>
  );
}

export function Card({ ribbon, interactive, selected, disabled, onClick, children, className, ...rest }: CardProps) {
  const content = (
    <>
      {ribbon ? <Ribbon>{ribbon}</Ribbon> : null}
      {children}
    </>
  );
  const classes = cx(FRAME, ribbon ? "pt-12" : null, interactive ? INTERACTIVE : null, className);
  if (interactive) {
    return (
      <button type="button" aria-pressed={selected} disabled={disabled} onClick={onClick} className={classes} {...rest}>
        {content}
      </button>
    );
  }
  return (
    <div className={classes} {...rest}>
      {content}
    </div>
  );
}
