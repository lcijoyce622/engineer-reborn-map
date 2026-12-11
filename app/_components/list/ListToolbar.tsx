"use client";

import { Button } from "@/components/ui/Button";
import { BRAND_SORTS, MAX_QUERY_LENGTH, type BrandSort } from "@/lib/brands/constants";
import { theme } from "@/theme";
import { fillCopy } from "../fillCopy";

const { list, filters } = theme.copy;

const SORT_LABELS: Record<BrandSort, string> = {
  totalInvestmentAsc: list.sortTotalInvestmentAsc,
  franchiseFeeAsc: list.sortFranchiseFeeAsc,
  storeCountDesc: list.sortStoreCountDesc,
  fetchedAtDesc: list.sortFetchedAtDesc,
};

const FIELD_CLASS = "h-11 rounded-control border-2 border-strong bg-surface px-3 type-body text-primary";

export type ListToolbarProps = {
  query: string;
  onQueryChange: (query: string) => void;
  sort: BrandSort;
  onSortChange: (sort: BrandSort) => void;
  onOpenFilters: () => void;
  activeFilterCount: number;
};

export function ListToolbar({ query, onQueryChange, sort, onSortChange, onOpenFilters, activeFilterCount }: ListToolbarProps) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <label className="flex w-full min-w-0 flex-col gap-1 type-chip md:w-auto md:flex-1">
        {list.searchLabel}
        <input
          type="search"
          maxLength={MAX_QUERY_LENGTH}
          placeholder={list.searchPlaceholder}
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          className={FIELD_CLASS}
        />
      </label>
      <label className="flex flex-col gap-1 type-chip">
        {list.sortLabel}
        <select
          value={sort}
          onChange={(e) => {
            const next = BRAND_SORTS.find((s) => s === e.target.value);
            if (next) onSortChange(next);
          }}
          className={FIELD_CLASS}
        >
          {BRAND_SORTS.map((id) => (
            <option key={id} value={id}>
              {SORT_LABELS[id]}
            </option>
          ))}
        </select>
      </label>
      <Button variant="secondary" size="sm" className="md:hidden" onClick={onOpenFilters} data-open-filters>
        {activeFilterCount > 0 ? fillCopy(filters.openWithCount, { count: activeFilterCount }) : filters.open}
      </Button>
    </div>
  );
}
