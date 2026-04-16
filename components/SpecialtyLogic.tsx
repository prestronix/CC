"use client";

import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { BiltGotchaCallout } from "@/components/BiltGotchaCallout";
import type { MonthlySpend } from "@/lib/calculations";
import { biltMortgageHighlight, biltQualifyingNonHousing } from "@/lib/calculations";

const RENT_MAX = 12_000;

function formatMoney(n: number) {
  return n.toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

interface SpecialtyLogicProps {
  spend: MonthlySpend;
  onSpendChange: (next: MonthlySpend) => void;
  mortgageMode: boolean;
  onMortgageModeChange: (v: boolean) => void;
}

export function SpecialtyLogic({
  spend,
  onSpendChange,
  mortgageMode,
  onMortgageModeChange,
}: SpecialtyLogicProps) {
  const q = biltQualifyingNonHousing(spend);
  const highlight = biltMortgageHighlight(spend, mortgageMode);

  return (
    <section className="light-panel-sheen space-y-6 rounded-xl border border-border/90 bg-card/90 p-6 shadow-sm ring-1 ring-primary/10 backdrop-blur-sm dark:border-zinc-800/80 dark:bg-zinc-950/40 dark:ring-white/[0.04]">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Step 3 · Specialty logic &amp; toggles
        </p>
        <h2 className="mt-1 text-xl font-semibold tracking-tight text-foreground">
          Specialty Logic &amp; Toggles
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Rent and Bilt mortgage qualification inputs from Bilt Rewards program rules. Palladium is
          modeled as its own product in the matrix and leaderboard (Step 4–5).
        </p>
      </div>

      <BiltGotchaCallout />

      <div className="space-y-3 rounded-lg border border-border bg-muted/35 p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
        <div className="flex items-end justify-between gap-3">
          <div>
            <Label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Rent / mortgage (monthly)
            </Label>
            <p className="text-[11px] text-muted-foreground">
              Separate from category sliders — Bilt housing math only
            </p>
          </div>
          <span className="font-mono text-base tabular-nums text-foreground">
            {formatMoney(spend.rentMortgage)}
            <span className="text-[10px] text-muted-foreground"> /mo</span>
          </span>
        </div>
        <Slider
          min={0}
          max={RENT_MAX}
          step={50}
          value={[spend.rentMortgage]}
          onValueChange={([v]) =>
            onSpendChange({
              ...spend,
              rentMortgage: v ?? 0,
            })
          }
        />
      </div>

      <div
        className={`rounded-lg border p-4 ${
          mortgageMode && !highlight.qualifying
            ? "border-amber-500/40 bg-amber-500/[0.12] dark:border-amber-500/35 dark:bg-amber-500/5"
            : "border-border bg-muted/35 dark:border-zinc-800 dark:bg-zinc-900/40"
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-prose space-y-2">
            <p className="text-sm font-medium text-foreground">Mortgage qualification mode</p>
            <p className="text-sm text-muted-foreground">
              <strong className="text-foreground">On</strong> — modeled Bilt and Palladium earn
              includes rent/mortgage points only if qualifying non-housing spend on the card reaches{" "}
              <span className="font-mono text-foreground">$500</span> per month (dining, travel, other,
              digital subscriptions, and apparel — not groceries, not rent), per Bilt program
              disclosures.
            </p>
            <p className="text-sm text-muted-foreground">
              <strong className="text-foreground">Off</strong> — rent/mortgage points are excluded
              from modeled totals so you can compare cards without Bilt housing earn.
            </p>
            <p className="text-xs text-muted-foreground">
              Qualifying non-housing (for the $500 bar):{" "}
              <span className="font-mono text-foreground/90">{formatMoney(q)}</span> / mo
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2 rounded-md border border-border bg-background/90 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950/60">
            <Label htmlFor="mortgage-mode" className="cursor-pointer text-sm text-foreground/90">
              On
            </Label>
            <Checkbox
              id="mortgage-mode"
              checked={mortgageMode}
              onCheckedChange={(c) => onMortgageModeChange(c === true)}
              className="h-5 w-5"
            />
          </div>
        </div>

        {!mortgageMode ? (
          <p className="mt-3 text-sm text-muted-foreground">
            Housing points are not counted while modeling is off — leaderboard and Step 2 update
            immediately when you toggle.
          </p>
        ) : null}

        {mortgageMode && !highlight.qualifying ? (
          <p className="mt-3 text-sm text-amber-900 dark:text-amber-200/90">
            Housing points are off until you add{" "}
            <span className="font-mono font-medium">{formatMoney(highlight.shortfall)}</span> more
            across qualifying categories (see Step 2 progress bar).
          </p>
        ) : null}

        {mortgageMode && highlight.qualifying ? (
          <p className="mt-3 text-sm text-muted-foreground">
            Housing points active — modeled{" "}
            <span className="font-mono text-foreground">
              {Math.round(highlight.annualRentPts).toLocaleString()}
            </span>{" "}
            pts / yr on rent (cap applies per Bilt program rules).
          </p>
        ) : null}
      </div>
    </section>
  );
}
