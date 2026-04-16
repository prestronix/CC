"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { CARDS } from "@/constants/cardData";

interface WalletStepProps {
  owned: Record<string, boolean>;
  onOwnedChange: (id: string, v: boolean) => void;
}

export function WalletStep({ owned, onOwnedChange }: WalletStepProps) {
  return (
    <section className="light-panel-sheen space-y-5 rounded-xl border border-border/90 bg-card/85 p-6 shadow-sm ring-1 ring-primary/10 backdrop-blur-sm dark:bg-card/80 dark:ring-white/[0.04]">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Step 1 · Your wallet
        </p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
          Cards you already carry
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Mark what you own first so portfolio routing and “what to add next” use the right
          baseline before you tune spend and benefits.
        </p>
      </div>
      <div className="flex flex-wrap gap-2 rounded-lg border border-border/80 bg-muted/30 p-4">
        {CARDS.map((c) => (
          <label
            key={c.id}
            htmlFor={`wallet-${c.id}`}
            className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border/60 bg-background/60 px-3 py-2.5 transition-colors hover:border-primary/45 hover:bg-background/90"
          >
            <Checkbox
              id={`wallet-${c.id}`}
              checked={!!owned[c.id]}
              onCheckedChange={(v) => onOwnedChange(c.id, v === true)}
            />
            <span className="text-sm font-medium leading-tight text-foreground">{c.name}</span>
          </label>
        ))}
      </div>
    </section>
  );
}
