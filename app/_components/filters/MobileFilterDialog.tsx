"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { CloseIcon } from "@/components/ui/CloseIcon";
import { useDialogFocus } from "@/components/ui/useDialogFocus";
import type { BrandFilter } from "@/lib/brands/types";
import { theme } from "@/theme";
import { fillCopy } from "../fillCopy";
import { FilterPanel } from "./FilterPanel";
import { EMPTY_FILTER, toggleIndustry, toggleTier } from "./filterParams";

const { filters, ui } = theme.copy;

export type MobileFilterDialogProps = {
  open: boolean;
  onClose: () => void;
  filter: BrandFilter;
  /** 按「看 N 個結果」才呼叫;草稿不會即時套用 */
  onApply: (next: BrandFilter) => void;
  /** 某個草稿條件會剩幾個品牌 */
  countFor: (filter: BrandFilter) => number;
};

type InnerProps = Omit<MobileFilterDialogProps, "open">;

function Inner({ onClose, filter, onApply, countFor }: InnerProps) {
  const titleId = useId();
  // 每次打開都重新掛載,草稿一開始等於目前條件
  const [draft, setDraft] = useState(filter);
  const ref = useDialogFocus<HTMLDivElement>({ open: true, onClose, trap: true });
  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex flex-col bg-page md:hidden"
    >
      <div className="flex h-13 items-center gap-3 bg-linear-to-r from-(--gradient-topbar-from) to-(--gradient-topbar-to) px-3 text-inverted">
        <h2 id={titleId} className="flex-1 type-title">
          {filters.dialogTitle}
        </h2>
        <Button variant="ghostOnDark" size="sm" aria-label={ui.close} onClick={onClose}>
          <CloseIcon />
        </Button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <FilterPanel
          filter={draft}
          onToggleIndustry={(id) => setDraft((d) => toggleIndustry(d, id))}
          onToggleTier={(id) => setDraft((d) => toggleTier(d, id))}
        />
      </div>
      <div className="flex gap-3 border-t-2 border-default bg-surface p-4">
        <Button variant="secondary" onClick={() => setDraft({ ...EMPTY_FILTER, query: draft.query })}>
          {filters.reset}
        </Button>
        <Button
          className="flex-1"
          onClick={() => {
            onApply(draft);
            onClose();
          }}
        >
          {fillCopy(filters.apply, { count: countFor(draft) })}
        </Button>
      </div>
    </div>
  );
}

/** 手機的篩選整頁:改的是草稿,按底部按鈕才套用;Esc 和 ✕ 關閉不套用 */
export function MobileFilterDialog({ open, ...rest }: MobileFilterDialogProps) {
  return open ? <Inner {...rest} /> : null;
}
