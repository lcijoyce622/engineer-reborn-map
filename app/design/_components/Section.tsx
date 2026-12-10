import type { ReactNode } from "react";

/** 範例頁的一個區塊:標題加內容 */
export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="flex flex-col gap-4">
      <h2 id={`${id}-title`} className="type-heading">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** 一個 token 樣本:上面是樣子,下面是 token 名 */
export function TokenSample({ name, children }: { name: string; children: ReactNode }) {
  return (
    <figure data-token={name} className="m-0 flex flex-col gap-2">
      {children}
      <figcaption>
        <code className="type-caption break-all text-secondary">{name}</code>
      </figcaption>
    </figure>
  );
}
