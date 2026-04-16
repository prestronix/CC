"use client";

import { useMemo } from "react";
import { Medal } from "lucide-react";
import { CARDS } from "@/constants/cardData";
import {
  cardById,
  netAnnualValue,
  portfolioNetRoi,
  recommendCards,
  type CalculatorContext,
} from "@/lib/calculations";
import { cn } from "@/lib/utils";

const TIE_ORDER = [
  "csr",
  "amex-platinum",
  "venture-x",
  "bilt",
  "bilt-palladium",
] as const;

function formatMoney(n: number) {
  return n.toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

function medalForRank(rank: number) {
  if (rank === 0)
    return <Medal className="h-8 w-8 text-amber-400" aria-label="First place" />;
  if (rank === 1)
    return <Medal className="h-7 w-7 text-slate-400 dark:text-zinc-400" aria-label="Second place" />;
  if (rank === 2) return <Medal className="h-7 w-7 text-amber-800" aria-label="Third place" />;
  return (
    <span className="flex h-7 w-7 items-center justify-center font-mono text-xs text-muted-foreground">
      {rank + 1}
    </span>
  );
}

interface ROILeaderboardProps {
  ctx: CalculatorContext;
  owned: Record<string, boolean>;
}

export function ROILeaderboard({ ctx, owned }: ROILeaderboardProps) {
  const ownedIds = Object.entries(owned)
    .filter(([, v]) => v)
    .map(([k]) => k);

  const ranked = useMemo(() => {
    const items = CARDS.map((card) => ({
      card,
      net: netAnnualValue(card, ctx),
    }));
    return [...items].sort((a, b) => {
      if (b.net !== a.net) return b.net - a.net;
      return TIE_ORDER.indexOf(a.card.id as (typeof TIE_ORDER)[number]) -
        TIE_ORDER.indexOf(b.card.id as (typeof TIE_ORDER)[number]);
    });
  }, [ctx]);

  const leaderNet = ranked[0]?.net ?? 0;
  const rec = useMemo(() => recommendCards(ownedIds, ctx), [ownedIds, ctx]);
  const portfolio = useMemo(
    () => (ownedIds.length > 0 ? portfolioNetRoi(ownedIds, ctx) : null),
    [ownedIds, ctx],
  );

  return (
    <div className="light-panel-sheen space-y-6 rounded-xl border border-border/90 bg-card/80 p-6 shadow-sm ring-1 ring-primary/10 dark:bg-card/70 dark:ring-white/[0.04]">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Step 5 · Compare ROI
        </p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
          Modeled net annual value
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Standalone economics per product. Wallet selection lives in Step 1 — portfolio routing and
          suggestions use those checkboxes.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {ranked.map(({ card, net }, idx) => {
          const isLeader = idx === 0;
          const showChaseCallout =
            card.id === "csr" && (isLeader || leaderNet - net <= 100);

          return (
            <div
              key={card.id}
              className={cn(
                "relative flex flex-col rounded-xl border bg-muted/25 p-5 shadow-sm",
                isLeader ? "border-green-600/50" : "border-border/80",
                showChaseCallout && "ring-2 ring-green-500/35",
                idx % 2 === 1 && "bg-muted/40",
              )}
            >
              <div className="mb-3 flex items-start justify-between gap-2">
                {medalForRank(idx)}
                {showChaseCallout ? (
                  <span className="rounded-full bg-green-600/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-green-400">
                    Chase focus
                  </span>
                ) : null}
              </div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{card.issuer}</p>
              <p className="text-sm font-semibold text-foreground">{card.name}</p>
              <p
                className={cn(
                  "mt-4 font-mono font-bold tabular-nums tracking-tight text-4xl sm:text-5xl",
                  net >= 0 ? "text-green-400" : "text-red-400",
                )}
              >
                {formatMoney(net)}
              </p>
              <p className="text-[11px] text-muted-foreground">Net annual ROI (pts + benefits − fee)</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-lg border border-border/80 bg-muted/30 p-4 text-sm text-muted-foreground">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Portfolio note</p>
        {portfolio ? (
          <p className="mt-2">
            Marked wallet modeled net:{" "}
            <span className="font-mono text-lg font-semibold text-green-400">
              {formatMoney(portfolio.total)}
            </span>
            <span className="text-muted-foreground"> / yr</span>
          </p>
        ) : (
          <p className="mt-2">Check at least one card to see combined portfolio net.</p>
        )}
        <div className="mt-4 border-t border-border/80 pt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{rec.headline}</p>
          <p className="mt-2 leading-relaxed">{rec.reason}</p>
          {rec.suggestedCardIds.length > 0 ? (
            <ul className="mt-2 space-y-1 text-foreground/90">
              {rec.suggestedCardIds.map((id) => (
                <li key={id} className="font-medium">
                  → {cardById[id]?.name}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </div>
  );
}
