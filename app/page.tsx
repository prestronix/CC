"use client";

import { useMemo, useState } from "react";
import { BenefitSelectorMatrix } from "@/components/BenefitSelectorMatrix";
import { RedemptionInsight } from "@/components/RedemptionInsight";
import { ROILeaderboard } from "@/components/ROILeaderboard";
import { SpecialtyLogic } from "@/components/SpecialtyLogic";
import { SpendEngine } from "@/components/SpendEngine";
import { ThemeToggle } from "@/components/ThemeToggle";
import { WalletStep } from "@/components/WalletStep";
import { CARDS, defaultBenefitIncluded } from "@/constants/cardData";
import type { CalculatorContext, MonthlySpend } from "@/lib/calculations";

const DEFAULT_SPEND: MonthlySpend = {
  rentMortgage: 3200,
  dining: 900,
  travel: 1200,
  groceries: 600,
  other: 700,
  digitalSubscriptions: 45,
  apparelMonthly: 120,
};

export default function Page() {
  const [spend, setSpend] = useState<MonthlySpend>(DEFAULT_SPEND);
  const [mortgageMode, setMortgageMode] = useState(true);
  const [owned, setOwned] = useState<Record<string, boolean>>({});
  const [benefitIncluded, setBenefitIncluded] = useState<Record<string, boolean>>(() =>
    defaultBenefitIncluded(),
  );

  const ctx: CalculatorContext = useMemo(
    () => ({
      spend,
      mortgageMode,
      benefitIncluded,
    }),
    [spend, mortgageMode, benefitIncluded],
  );

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10">
      <header className="mb-12 border-b border-border/80 pb-10 dark:border-border/80">
        <div className="flex flex-col gap-6 rounded-2xl border border-primary/15 bg-gradient-to-br from-sky-100/90 via-card to-violet-100/80 p-6 shadow-sm ring-1 ring-sky-200/60 dark:border-transparent dark:bg-transparent dark:p-0 dark:shadow-none dark:ring-0 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary/80 dark:text-muted-foreground">
              2026 fee schedule · points at issuer-disclosed floor redemption only (see Step 6)
            </p>
            <h1 className="mt-2 bg-gradient-to-r from-slate-900 via-primary to-indigo-800 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl dark:bg-none dark:text-foreground">
              Premium Credit Card ROI Optimizer
            </h1>
            <p className="mt-3 max-w-2xl text-base text-muted-foreground">
              Compare products using official program terms links and the lowest published fixed-value
              redemption rate per program—no transfer premiums or speculative point valuations.
            </p>
          </div>
          <div className="shrink-0 sm:pt-1">
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="flex flex-col gap-14">
        <WalletStep
          owned={owned}
          onOwnedChange={(id, v) => setOwned((prev) => ({ ...prev, [id]: v }))}
        />

        <SpendEngine spend={spend} onSpendChange={setSpend} mortgageMode={mortgageMode} ctx={ctx} />

        <SpecialtyLogic
          spend={spend}
          onSpendChange={setSpend}
          mortgageMode={mortgageMode}
          onMortgageModeChange={setMortgageMode}
        />

        <BenefitSelectorMatrix
          ctx={ctx}
          benefitIncluded={benefitIncluded}
          onBenefitIncludedChange={(key, value) =>
            setBenefitIncluded((prev) => ({ ...prev, [key]: value }))
          }
        />

        <ROILeaderboard ctx={ctx} owned={owned} />

        <RedemptionInsight />
      </div>

      <footer className="mt-16 border-t border-border/80 pt-8 text-center text-xs text-muted-foreground">
        Educational model — not financial advice. Confirm every rate and benefit in the issuer&apos;s
        current Terms &amp; Conditions before applying.
      </footer>
    </main>
  );
}
