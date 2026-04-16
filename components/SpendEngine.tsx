"use client";

import { useMemo } from "react";
import { ExternalLink } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { CARDS } from "@/constants/cardData";
import type { CalculatorContext, MonthlySpend } from "@/lib/calculations";
import { biltQualifyingNonHousing, pointsPerYearForCard } from "@/lib/calculations";
import { cn } from "@/lib/utils";

const SLIDER_MAX: Partial<Record<keyof MonthlySpend, number>> = {
  dining: 4_000,
  travel: 8_000,
  groceries: 2_500,
  other: 8_000,
  digitalSubscriptions: 800,
  apparelMonthly: 3_000,
};

const SLIDER_KEYS = [
  "dining",
  "travel",
  "groceries",
  "other",
  "digitalSubscriptions",
  "apparelMonthly",
] as const satisfies readonly (keyof MonthlySpend)[];

const LABELS: Record<(typeof SLIDER_KEYS)[number], { label: string; hint: string }> = {
  dining: { label: "Dining", hint: "Restaurants, bars, delivery" },
  travel: { label: "Travel", hint: "Flights, hotels, ground transport" },
  groceries: { label: "Groceries", hint: "Supermarkets" },
  other: { label: "Other", hint: "General non-bonus spend" },
  digitalSubscriptions: {
    label: "Digital subscriptions",
    hint: "Streaming, software, news",
  },
  apparelMonthly: { label: "Apparel", hint: "Clothing & sportswear" },
};

function formatMoney(n: number) {
  return n.toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

interface SpendEngineProps {
  spend: MonthlySpend;
  onSpendChange: (next: MonthlySpend) => void;
  mortgageMode: boolean;
  ctx: CalculatorContext;
}

export function SpendEngine({ spend, onSpendChange, mortgageMode, ctx }: SpendEngineProps) {
  const q = biltQualifyingNonHousing(spend);
  const target = 500;
  const progress = mortgageMode ? Math.min(1, q / target) : 0;

  const earnRows = useMemo(
    () =>
      CARDS.map((card) => {
        const pts = pointsPerYearForCard(card, ctx);
        const floor = card.floorRedemptionUsdPerPoint;
        return {
          id: card.id,
          name: card.name,
          pts,
          dollars: pts * floor,
          floorCpp: floor * 100,
          termsUrl: card.programTermsUrl,
        };
      }),
    [ctx],
  );

  return (
    <div className="light-panel-sheen space-y-8 rounded-xl border border-border/90 bg-card/90 p-6 shadow-sm ring-1 ring-primary/10 backdrop-blur-sm dark:border-zinc-800/80 dark:bg-zinc-950/40 dark:ring-white/[0.04]">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Step 2 · Spending engine
        </p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
          Define monthly input
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Adjust category spend. Points convert to dollars only at each program&apos;s{" "}
          <strong>floor</strong> rate from issuer program terms (see Step 6). Rent and mortgage live
          under Specialty Logic.
        </p>
      </div>

      <div className="space-y-3 rounded-lg border border-border bg-muted/35 p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Floor redemption rate by product (issuer terms)
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-xs">
            <thead>
              <tr className="border-b border-border text-muted-foreground dark:border-zinc-700">
                <th className="py-2 pr-3 font-medium">Product</th>
                <th className="py-2 pr-3 font-mono">Floor</th>
                <th className="py-2 font-medium">Program terms</th>
              </tr>
            </thead>
            <tbody>
              {CARDS.map((c) => (
                <tr key={c.id} className="border-b border-border/70 last:border-0 dark:border-zinc-800/80">
                  <td className="py-2 pr-3 text-foreground">{c.name}</td>
                  <td className="py-2 pr-3 font-mono tabular-nums text-foreground/90">
                    {(c.floorRedemptionUsdPerPoint * 100).toFixed(2)}¢/pt
                  </td>
                  <td className="py-2">
                    <a
                      href={c.programTermsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-primary underline-offset-2 hover:underline"
                    >
                      View terms
                      <ExternalLink className="h-3 w-3 shrink-0 opacity-80" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-2 rounded-lg border border-border bg-muted/45 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
        {mortgageMode ? (
          <>
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Bilt mortgage unlock (non-housing on card)
                </p>
                <p className="mt-0.5 font-mono text-sm text-foreground/90">
                  {formatMoney(q)}{" "}
                  <span className="text-muted-foreground">/ {formatMoney(target)}</span>
                </p>
              </div>
              <p className="text-xs text-muted-foreground">
                Dining + travel + other + digital + apparel (excludes rent & groceries)
              </p>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-muted dark:bg-zinc-800">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-300",
                  progress >= 1 ? "bg-primary" : "bg-primary/85",
                )}
                style={{ width: `${progress * 100}%` }}
              />
            </div>
          </>
        ) : (
          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Bilt rent / mortgage (modeled)
            </p>
            <p className="text-sm text-muted-foreground">
              Mortgage qualification modeling is <strong className="text-foreground">off</strong>.
              Rent and mortgage points are <strong className="text-foreground">not</strong> included
              in Bilt or Palladium earn for this run.
            </p>
          </div>
        )}
      </div>

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {SLIDER_KEYS.map((key) => {
          const max = SLIDER_MAX[key] ?? 4_000;
          const { label, hint } = LABELS[key];
          return (
            <div
              key={key}
              className="space-y-3 rounded-lg border border-border/90 bg-muted/25 p-4 dark:border-zinc-800/90 dark:bg-zinc-900/30"
            >
              <div className="flex items-end justify-between gap-2">
                <div>
                  <Label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {label}
                  </Label>
                  <p className="text-[11px] text-muted-foreground">{hint}</p>
                </div>
                <span className="font-mono text-base tabular-nums text-foreground">
                  {formatMoney(spend[key])}
                  <span className="text-[10px] text-muted-foreground"> /mo</span>
                </span>
              </div>
              <Slider
                min={0}
                max={max}
                step={key === "digitalSubscriptions" ? 5 : 50}
                value={[spend[key]]}
                onValueChange={([v]) =>
                  onSpendChange({
                    ...spend,
                    [key]: v ?? 0,
                  })
                }
              />
            </div>
          );
        })}
      </div>

      <div className="rounded-lg border border-border bg-muted/35 p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Estimated annual earn (points × program floor only)
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {earnRows.map((row) => (
            <div
              key={row.id}
              className="flex flex-col rounded-md border border-border/80 bg-background/80 px-3 py-2 dark:border-zinc-800/80 dark:bg-zinc-950/50"
            >
              <span className="text-[11px] font-medium text-muted-foreground">{row.name}</span>
              <span className="font-mono text-sm tabular-nums text-foreground">
                {Math.round(row.pts).toLocaleString()} pts
              </span>
              <span className="text-[10px] text-muted-foreground">
                @ {row.floorCpp.toFixed(2)}¢ floor → {formatMoney(row.dollars)} / yr
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
