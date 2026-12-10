"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { cx } from "@/components/ui/cx";
import { Section, TokenSample } from "./Section";
import { MOTION_TOKENS } from "./tokens";

export function MotionSection() {
  const [plays, setPlays] = useState<Record<string, number>>({});
  return (
    <Section id="motion" title="動態">
      <p className="type-body-sm text-secondary">按「重播」看進場:淡入加往上 8px。系統開了「減少動態」時只淡入、不位移。</p>
      <div className="flex flex-wrap gap-6">
        {MOTION_TOKENS.map((token) => (
          <TokenSample key={token.name} name={token.name}>
            <div className="flex items-center gap-3">
              <div
                key={plays[token.name] ?? 0}
                data-motion-sample={token.name}
                className={cx("size-12 rounded-control gloss-gold", token.animationClass)}
              />
              <Button variant="secondary" size="sm" onClick={() => setPlays((p) => ({ ...p, [token.name]: (p[token.name] ?? 0) + 1 }))}>
                重播
              </Button>
            </div>
          </TokenSample>
        ))}
      </div>
    </Section>
  );
}
