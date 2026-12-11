import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { theme } from "@/theme";

const { empty } = theme.copy;

/** 篩選或搜尋後沒有任何品牌 */
export function EmptyResult({ onClear }: { onClear: () => void }) {
  return (
    <div data-empty className="flex flex-col items-center gap-4 rounded-card bg-surface p-8 text-center shadow-[inset_0_0_0_2px_var(--cream-300)]">
      <Icon src={theme.assets.tiers.secret.icon} alt="" width={96} />
      <p className="type-body">{empty.body}</p>
      <Button variant="secondary" onClick={onClear}>
        {empty.action}
      </Button>
    </div>
  );
}
