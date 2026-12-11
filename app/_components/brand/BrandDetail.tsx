import type { ReactNode } from "react";
import { buttonClass } from "@/components/ui/Button";
import { cx } from "@/components/ui/cx";
import { Icon } from "@/components/ui/Icon";
import { Tag } from "@/components/ui/Tag";
import { FEE_KEYS, META_SEPARATOR } from "@/lib/brands/constants";
import { moneyTierOf } from "@/lib/brands/derive";
import { formatArea, formatDate, formatMoney, formatStoreCount, isMoneyDisclosed } from "@/lib/brands/format";
import type { Brand, Money } from "@/lib/brands/types";
import { theme } from "@/theme";
import { fillCopy } from "../fillCopy";
import { TEXT_LINK_CLASS } from "../links";
import { mailtoHref, telHref } from "./contactLinks";

const copy = theme.copy.brand;
const { jobs, tiers, ui } = theme.assets;

const EXTERNAL = { target: "_blank", rel: "noopener noreferrer" } as const;
const LINK_CLASS = cx(TEXT_LINK_CLASS, "inline-flex min-h-11 items-center sm:min-h-8");

/** 費用列的順序照 FEE_KEYS;文案的鍵名跟費用項目同名 */
const FEE_ROWS = FEE_KEYS.map((key) => ({ key, label: copy[key] }));

type FieldProps = { name: string; label: string; raw?: string; source?: Money["source"]; children: ReactNode };

function Field({ name, label, raw, source, children }: FieldProps) {
  return (
    <div data-field={name} className="grid grid-cols-[96px_1fr] border-t border-[var(--cream-200)] first:border-t-0">
      <dt className="bg-[var(--cream-50)] px-3 py-2 type-body-sm font-bold text-secondary">{label}</dt>
      <dd className="px-3 py-2 type-body-sm">
        <span data-value>{children}</span>
        {raw ? (
          <span data-raw className="block type-caption text-secondary">
            {fillCopy(copy.rawText, { raw })}
          </span>
        ) : null}
        {source ? (
          <a data-fee-source href={source.url} {...EXTERNAL} className={cx(LINK_CLASS, "type-caption")}>
            {fillCopy(copy.feeSource, { name: source.name })}
          </a>
        ) : null}
      </dd>
    </div>
  );
}

function Section({ icon, title, children }: { icon: string; title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="flex items-center gap-2 type-title">
        <Icon src={icon} alt="" width={24} />
        {title}
      </h3>
      {children}
    </section>
  );
}

/** 沒有金額時的費用說明:官網怎麼寫,附看原頁連結(要洽詢的照官網原文) */
function FeeNote({ note }: { note: Brand["feeNote"] }) {
  if (note.status === "listed") return null;
  const text =
    note.status === "contact"
      ? fillCopy(copy.feeNoteContact, { text: note.text ?? "" })
      : note.status === "imageOnly"
        ? copy.feeNoteImageOnly
        : copy.feeNoteNotMentioned;
  return (
    <p data-fee-note={note.status} className="rounded-control bg-[var(--cream-50)] px-3 py-2 type-body-sm">
      <span data-fee-note-text className="block">
        {text}
      </span>
      <a href={note.url} {...EXTERNAL} className={LINK_CLASS}>
        {copy.feeNoteLink}
      </a>
    </p>
  );
}

const FIELDS_CLASS = "overflow-hidden rounded-control shadow-[inset_0_0_0_2px_var(--cream-300)]";

/** 詳細面板的內容;爬來的文字都當純文字放進 JSX */
export function BrandDetail({ brand }: { brand: Brand }) {
  const { company, contacts, fees, source } = brand;
  const job = jobs[brand.industry];
  const tier = tiers[moneyTierOf(brand)];
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Tag accent={`var(${job.colorVar})`} edge={`var(${job.edgeVar})`} icon={<Icon src={job.icon} alt="" width={24} />}>
          {job.label}
        </Tag>
        <Tag accent={`var(${tier.colorVar})`} edge={`var(${tier.edgeVar})`} icon={<Icon src={tier.icon} alt="" width={24} />}>
          {tier.label}
        </Tag>
      </div>
      {brand.freshness.status === "stale" ? (
        <p data-stale-notice className="rounded-control bg-[var(--gold-100)] px-3 py-2 type-body-sm">
          {fillCopy(copy.staleNotice, { date: formatDate(source.fetchedAt) })}
        </p>
      ) : null}
      <p className="type-body-sm text-secondary" data-company>
        {company.taxId ? `${company.name}${META_SEPARATOR}${copy.taxId} ${company.taxId}` : company.name}
      </p>
      <p className="flex items-baseline gap-2">
        <span className="type-caption text-secondary">{copy.totalInvestment}</span>
        <span data-hero-money className="type-money">
          {formatMoney(fees.totalInvestment)}
        </span>
      </p>
      <Section icon={ui.coin} title={copy.feesTitle}>
        <FeeNote note={brand.feeNote} />
        <dl className={FIELDS_CLASS}>
          {FEE_ROWS.map(({ key, label }) => (
            <Field key={key} name={key} label={label} raw={fees[key]?.raw} source={fees[key]?.source}>
              <span className={isMoneyDisclosed(fees[key]) ? undefined : "text-secondary"}>{formatMoney(fees[key])}</span>
            </Field>
          ))}
          {brand.areaPing !== null ? (
            <Field name="area" label={copy.area}>
              {formatArea(brand.areaPing)}
            </Field>
          ) : null}
        </dl>
      </Section>
      <Section icon={ui.swords} title={copy.infoTitle}>
        <dl className={FIELDS_CLASS}>
          <Field name="storeCount" label={copy.storeCount}>
            {formatStoreCount(brand.storeCount)}
          </Field>
          <Field name="address" label={copy.address}>
            {brand.locations[0].address}
          </Field>
          {brand.briefings.map((b) => {
            const text = fillCopy(copy.briefingText, { date: formatDate(b.date), place: b.place });
            return (
              <Field key={`${b.date}-${b.place}`} name="briefing" label={copy.briefing}>
                {b.url ? (
                  <a href={b.url} {...EXTERNAL} className={LINK_CLASS}>
                    {text}
                  </a>
                ) : (
                  text
                )}
              </Field>
            );
          })}
        </dl>
      </Section>
      <Section icon={ui.moneyBag} title={copy.contactTitle}>
        <a data-contact="franchise" href={brand.franchiseUrl} {...EXTERNAL} className={`${buttonClass({ variant: "primary", size: "lg" })} w-full`}>
          {copy.franchiseLink}
        </a>
        <div className="flex flex-wrap gap-2">
          {contacts.phone ? (
            <a data-contact="phone" href={telHref(contacts.phone)} className={buttonClass({ variant: "secondary", size: "sm" })}>
              {fillCopy(copy.phone, { phone: contacts.phone })}
            </a>
          ) : null}
          {contacts.line ? (
            <a data-contact="line" href={contacts.line} {...EXTERNAL} className={buttonClass({ variant: "secondary", size: "sm" })}>
              {copy.line}
            </a>
          ) : null}
          {contacts.email ? (
            <a data-contact="email" href={mailtoHref(contacts.email)} className={buttonClass({ variant: "secondary", size: "sm" })}>
              {copy.email}
            </a>
          ) : null}
        </div>
      </Section>
      <p className="type-caption text-secondary">
        <a data-source href={source.url} {...EXTERNAL} className={LINK_CLASS}>
          {copy.source}
        </a>
        {META_SEPARATOR}
        <span data-fetched-at>{fillCopy(copy.fetchedAt, { date: formatDate(source.fetchedAt) })}</span>
      </p>
      <p className="type-caption text-secondary">{theme.copy.about.disclaimer}</p>
    </div>
  );
}
