"use client";

import { useState, type ReactNode } from "react";
import { Button, type ButtonVariant } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FilterChip } from "@/components/ui/FilterChip";
import { Icon } from "@/components/ui/Icon";
import { Tag } from "@/components/ui/Tag";
import { theme } from "@/theme";
import { Section } from "./Section";

const STATES = [
  { id: "normal", label: "一般" },
  { id: "hover", label: "滑過" },
  { id: "active", label: "按下" },
  { id: "focus", label: "焦點" },
  { id: "disabled", label: "停用" },
  { id: "selected", label: "選取" },
] as const;
type SampleState = (typeof STATES)[number]["id"];

/** 每種狀態要給元件的屬性 */
function stateProps(state: SampleState) {
  return {
    "data-preview": state === "hover" || state === "active" || state === "focus" ? state : undefined,
    disabled: state === "disabled",
    selected: state === "selected",
  };
}

function SampleRow({ name, render }: { name: string; render: (state: SampleState) => ReactNode }) {
  return (
    <div data-sample-component={name} className="flex flex-col gap-2">
      <h3 className="type-title">{name}</h3>
      <div className="flex flex-wrap items-center gap-6">
        {STATES.map((state) => (
          <div key={state.id} data-sample-state={state.id} className="flex flex-col items-start gap-2">
            {render(state.id)}
            <span className="type-caption text-secondary">{state.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const drink = theme.assets.jobs.drink;
const star = <Icon src={theme.assets.ui.star} alt="" width={24} />;

export function ComponentSection() {
  const [clicks, setClicks] = useState({ button: 0, disabled: 0, card: 0 });
  const [chipOn, setChipOn] = useState(false);
  const [cardOn, setCardOn] = useState(false);
  const variants: ButtonVariant[] = ["primary", "gold", "secondary", "ghost"];

  return (
    <Section id="components" title="元件">
      {variants.map((variant) => (
        <SampleRow
          key={variant}
          name={`Button-${variant}`}
          render={(state) => {
            const { selected, ...rest } = stateProps(state);
            return (
              <Button variant={variant} aria-pressed={selected || undefined} {...rest}>
                查看職業詳情
              </Button>
            );
          }}
        />
      ))}

      <div className="flex flex-col gap-2">
        <h3 className="type-title">Button 大小</h3>
        <div className="flex flex-wrap items-center gap-4">
          <Button size="sm">小 sm</Button>
          <Button size="md">中 md</Button>
          <Button size="lg">大 lg</Button>
        </div>
      </div>

      <SampleRow
        name="FilterChip"
        render={(state) => {
          const { selected, ...rest } = stateProps(state);
          return (
            <FilterChip
              pressed={selected}
              accent={`var(${drink.colorVar})`}
              edge={`var(${drink.edgeVar})`}
              icon={<Icon src={drink.icon} alt="" width={28} fallbackText="" />}
              badge={star}
              {...rest}
            >
              {drink.label}
            </FilterChip>
          );
        }}
      />

      <SampleRow
        name="Card"
        render={(state) => {
          const { selected, ...rest } = stateProps(state);
          return (
            <Card interactive selected={selected} ribbon={drink.label} className="w-60" {...rest}>
              <span className="type-title">珍奶研究所</span>
              <span className="type-caption text-secondary">總投資</span>
              <span className="type-money">80–120 萬</span>
            </Card>
          );
        }}
      />

      <div data-sample-component="Tag" className="flex flex-col gap-2">
        <h3 className="type-title">Tag</h3>
        <div className="flex flex-wrap items-center gap-4">
          {Object.values(theme.assets.tiers).map((tier) => (
            <Tag
              key={tier.label}
              accent={`var(${tier.colorVar})`}
              edge={`var(${tier.edgeVar})`}
              icon={<Icon src={tier.icon} alt="" width={20} fallbackText="" />}
            >
              {tier.label}
            </Tag>
          ))}
          <Tag variant="soft" accent={`var(${drink.colorVar})`} icon={<Icon src={drink.icon} alt="" width={20} fallbackText="" />}>
            {drink.label}
          </Tag>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="type-title">可以操作的樣本</h3>
        <div className="flex flex-wrap items-start gap-6">
          <div className="flex flex-col items-start gap-2">
            <Button onClick={() => setClicks((c) => ({ ...c, button: c.button + 1 }))}>點我</Button>
            <output data-click-count="Button" className="type-caption text-secondary">
              點了 {clicks.button} 次
            </output>
          </div>
          <div className="flex flex-col items-start gap-2">
            <Button disabled onClick={() => setClicks((c) => ({ ...c, disabled: c.disabled + 1 }))}>
              停用的按鈕
            </Button>
            <output data-click-count="disabled-button" className="type-caption text-secondary">
              點了 {clicks.disabled} 次
            </output>
          </div>
          <div className="flex flex-col items-start gap-2">
            <FilterChip
              data-sample-live="FilterChip"
              pressed={chipOn}
              onPressedChange={setChipOn}
              accent={`var(${drink.colorVar})`}
              edge={`var(${drink.edgeVar})`}
              icon={<Icon src={drink.icon} alt="" width={28} fallbackText="" />}
              badge={star}
            >
              {drink.label}
            </FilterChip>
          </div>
          <Card
            interactive
            data-sample-live="Card"
            selected={cardOn}
            onClick={() => {
              setCardOn((on) => !on);
              setClicks((c) => ({ ...c, card: c.card + 1 }));
            }}
            className="w-60"
          >
            <span className="type-title">點我選取</span>
            <span className="type-caption text-secondary">再點一次取消</span>
          </Card>
        </div>
      </div>
    </Section>
  );
}
