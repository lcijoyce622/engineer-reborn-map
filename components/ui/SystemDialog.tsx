"use client";

import { useId, type ReactNode } from "react";
import { useDialogFocus } from "./useDialogFocus";

export type SystemDialogProps = {
  open: boolean;
  onClose: () => void;
  /** 緞帶上的字,例如「系統提示」 */
  label: string;
  title: string;
  children?: ReactNode;
  /** 按鈕區;打開時焦點在第一個按鈕 */
  actions: ReactNode;
  /** 四個角的徽章(頁面傳圖,元件不拿主題素材) */
  ornament?: ReactNode;
  /** 旁邊站的角色圖(頁面傳圖);未滿 1024px 放標題上面,1024px 以上站在框左邊 */
  hero?: ReactNode;
};

const CORNERS = ["-top-4 -left-4", "-top-4 -right-4", "-bottom-4 -left-4", "-bottom-4 -right-4"];

function Ribbon({ label }: { label: string }) {
  const arcId = `ribbon-arc-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg aria-hidden viewBox="0 0 250 58" className="absolute -top-8 left-1/2 h-[58px] w-[250px] -translate-x-1/2 overflow-visible drop-shadow-[0_3px_2px_var(--black-a25)]">
      <defs>
        <linearGradient id={`${arcId}-body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--gold-200)" />
          <stop offset=".45" stopColor="var(--gold-400)" />
          <stop offset="1" stopColor="var(--gold-500)" />
        </linearGradient>
        <linearGradient id={`${arcId}-tail`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--gold-500)" />
          <stop offset="1" stopColor="var(--gold-700)" />
        </linearGradient>
        <path id={arcId} d="M44 33 Q125 19 206 33" />
      </defs>
      {/* 兩邊燕尾:比本體低一點、在後面 */}
      <path d="M40 22 Q22 23 6 22 Q3 22 4 25 L15 36 L4 47 Q3 50 6 50 Q24 49 46 50 Z" fill={`url(#${arcId}-tail)`} stroke="var(--gold-800)" strokeWidth="2" strokeLinejoin="round" />
      <path d="M210 22 Q228 23 244 22 Q247 22 246 25 L235 36 L246 47 Q247 50 244 50 Q226 49 204 50 Z" fill={`url(#${arcId}-tail)`} stroke="var(--gold-800)" strokeWidth="2" strokeLinejoin="round" />
      {/* 摺進去的暗面 */}
      <path d="M30 42 Q38 44 46 50 L46 41 Z" fill="var(--gold-800)" />
      <path d="M220 42 Q212 44 204 50 L204 41 Z" fill="var(--gold-800)" />
      {/* 本體:往上拱的布條 */}
      <path d="M30 14 Q125 -2 220 14 Q223 14.5 223 17.5 L223 39 Q223 42 220 42 Q125 26 30 42 Q27 42 27 39 L27 17.5 Q27 14.5 30 14 Z" fill={`url(#${arcId}-body)`} stroke="var(--gold-700)" strokeWidth="2" />
      <path d="M40 18 Q125 4 210 18" stroke="var(--white)" strokeWidth="2.2" fill="none" strokeLinecap="round" opacity=".75" />
      <path d="M34 20.5 Q125 6 216 20.5" stroke="var(--white)" strokeOpacity=".55" strokeWidth="1" fill="none" strokeDasharray="4 3" />
      <path d="M34 37 Q125 22 216 37" stroke="var(--gold-700)" strokeOpacity=".55" strokeWidth="1" fill="none" strokeDasharray="4 3" />
      <text fontSize="16" fontWeight="900" fill="var(--brown-900)" letterSpacing="2" stroke="var(--gold-100)" strokeWidth="2" paintOrder="stroke">
        <textPath href={`#${arcId}`} startOffset="50%" textAnchor="middle">
          {label}
        </textPath>
      </text>
    </svg>
  );
}

/** 遊戲的系統提示框:置中、後面有遮罩;焦點困在框內、Esc 關閉。關閉不做動畫。 */
export function SystemDialog({ open, onClose, label, title, children, actions, ornament, hero }: SystemDialogProps) {
  const titleId = useId();
  const ref = useDialogFocus<HTMLDivElement>({
    open,
    onClose,
    trap: true,
    getInitialFocus: (container) => container.querySelector<HTMLElement>("[data-dialog-actions] button"),
  });
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-overlay p-4 enter-fade">
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-surface="dark"
        className="relative w-[min(92vw,420px)] rounded-dialog px-6 pt-12 pb-6 text-center text-inverted system-dialog-frame enter-rise"
      >
        <Ribbon label={label} />
        {hero ? (
          <div aria-hidden data-dialog-hero className="mx-auto mb-2 w-24 lg:absolute lg:bottom-0 lg:-left-[176px] lg:mb-0 lg:w-40">
            {hero}
          </div>
        ) : null}
        <p className="sr-only">{label}</p>
        {ornament
          ? CORNERS.map((corner) => (
              <span key={corner} aria-hidden className={`absolute size-7 ${corner}`}>
                {ornament}
              </span>
            ))
          : null}
        <h2 id={titleId} className="type-heading">
          {title}
        </h2>
        {children ? <div className="mt-2 type-body">{children}</div> : null}
        <div data-dialog-actions className="mt-6 flex flex-col gap-3">
          {actions}
        </div>
      </div>
    </div>
  );
}
