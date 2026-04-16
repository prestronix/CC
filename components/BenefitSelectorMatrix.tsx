"use client";

import { useMemo } from "react";
import { AlertTriangle, ExternalLink, Info } from "lucide-react";
import type { BenefitKind, BenefitLine, CardDefinition, CreditCadence } from "@/constants/cardData";
import { benefitKey, CARDS } from "@/constants/cardData";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { CalculatorContext } from "@/lib/calculations";
import { benefitFaceAnnualUsd, benefitUtilizationFraction } from "@/lib/calculations";
import { cn } from "@/lib/utils";

const AMEX = CARDS.find((c) => c.id === "amex-platinum");

const kindOrder: Record<BenefitKind, number> = {
  statement_credit: 0,
  subscription_value: 1,
  passive_value: 2,
  non_monetary: 3,
};

function cadenceBadge(c?: CreditCadence) {
  if (!c)
    return <span className="font-mono text-[10px] uppercase text-muted-foreground">[ongoing]</span>;
  const label =
    c === "monthly"
      ? "monthly"
      : c === "quarterly"
        ? "quarterly"
        : c === "semi-annual"
          ? "semi-annual"
          : "annual";
  return (
    <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-muted-foreground dark:bg-zinc-800/90 dark:text-zinc-400">
      [{label}]
    </span>
  );
}

type MatrixRow = {
  rowKey: string;
  label: string;
  kind: BenefitKind;
  cadence?: CreditCadence;
  useItOrLoseIt: boolean;
  vendorDetails?: string;
  notes?: string;
  cells: Partial<Record<string, BenefitLine>>;
};

function buildRows(cards: CardDefinition[]): MatrixRow[] {
  const map = new Map<string, MatrixRow>();
  for (const card of cards) {
    for (const line of card.benefits) {
      const rowKey = `${line.label}__${line.kind}`;
      let row = map.get(rowKey);
      if (!row) {
        row = {
          rowKey,
          label: line.label,
          kind: line.kind,
          cadence: line.cadence,
          useItOrLoseIt: line.useItOrLoseIt,
          vendorDetails: line.vendorDetails,
          notes: line.notes,
          cells: {},
        };
        map.set(rowKey, row);
      } else {
        row.useItOrLoseIt = row.useItOrLoseIt || line.useItOrLoseIt;
        row.cadence = row.cadence ?? line.cadence;
        row.vendorDetails = row.vendorDetails ?? line.vendorDetails;
        row.notes = row.notes ?? line.notes;
      }
      row.cells[card.id] = line;
    }
  }
  return [...map.values()].sort((a, b) => {
    const ko = kindOrder[a.kind] - kindOrder[b.kind];
    if (ko !== 0) return ko;
    return a.label.localeCompare(b.label);
  });
}

interface BenefitSelectorMatrixProps {
  ctx: CalculatorContext;
  benefitIncluded: Record<string, boolean>;
  onBenefitIncludedChange: (key: string, value: boolean) => void;
}

function formatMoney(n: number) {
  return n.toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

export function BenefitSelectorMatrix({
  ctx,
  benefitIncluded,
  onBenefitIncludedChange,
}: BenefitSelectorMatrixProps) {
  const rows = useMemo(() => buildRows(CARDS), []);

  return (
    <div className="light-panel-sheen space-y-4 rounded-xl border border-border/90 bg-card/90 p-6 shadow-sm ring-1 ring-primary/10 backdrop-blur-sm dark:border-zinc-800/80 dark:bg-zinc-950/40 dark:ring-white/[0.04]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            Step 4 · Benefit selector matrix
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
            Customize counted value
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
            Check issuer-published benefits you will use. Dollar rows use stated face value scaled
            only by your spend inputs (utilization), not speculative redemption upside.
          </p>
        </div>
        {AMEX?.programTermsUrl ? (
          <a
            href={AMEX.programTermsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-muted/50 px-3 py-2 text-xs font-medium text-primary hover:bg-muted dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-blue-400 dark:hover:bg-zinc-800"
          >
            MR program terms
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        ) : null}
      </div>

      <div className="overflow-x-auto rounded-lg border border-border dark:border-zinc-800">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent dark:border-zinc-800">
              <TableHead className="sticky left-0 z-10 min-w-[220px] bg-background font-medium text-foreground shadow-[1px_0_0_0_hsl(var(--border))] dark:bg-zinc-950 dark:text-zinc-200 dark:shadow-none">
                Benefit
              </TableHead>
              <TableHead className="min-w-[100px] text-muted-foreground">Cadence</TableHead>
              {CARDS.map((c, i) => (
                <TableHead
                  key={c.id}
                  className={cn(
                    "min-w-[168px] font-mono text-[11px] uppercase text-muted-foreground",
                    i % 2 === 1 && "bg-muted/40 dark:bg-zinc-900/40",
                  )}
                >
                  {c.name}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.rowKey} className="border-border/80 dark:border-zinc-800/80">
                <TableCell className="sticky left-0 z-10 bg-background align-top shadow-[1px_0_0_0_hsl(var(--border))] dark:bg-zinc-950 dark:shadow-none">
                  <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium leading-snug text-foreground">{row.label}</p>
                      {row.notes ? (
                        <p className="mt-1 text-[11px] leading-snug text-muted-foreground">{row.notes}</p>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {row.useItOrLoseIt ? (
                        <span title="Use-it-or-lose-it credit" className="inline-flex">
                          <AlertTriangle
                            className="h-4 w-4 text-amber-600 dark:text-yellow-500"
                            aria-hidden
                          />
                        </span>
                      ) : null}
                      {row.vendorDetails ? (
                        <button
                          type="button"
                          title={row.vendorDetails}
                          className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
                          aria-label="Issuer detail — hover for terms"
                        >
                          <Info className="h-4 w-4" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="align-top text-muted-foreground">{cadenceBadge(row.cadence)}</TableCell>
                {CARDS.map((card, colIdx) => {
                  const line = row.cells[card.id];
                  if (!line) {
                    return (
                      <TableCell
                        key={card.id}
                        className={cn(
                          "align-top text-muted-foreground/80",
                          colIdx % 2 === 1 && "bg-muted/25 dark:bg-zinc-900/25",
                        )}
                      >
                        —
                      </TableCell>
                    );
                  }
                  const bk = benefitKey(card.id, line.id);
                  const checked = line.requireOptIn
                    ? benefitIncluded[bk] === true
                    : benefitIncluded[bk] !== false;
                  const face = benefitFaceAnnualUsd(line);
                  const util = benefitUtilizationFraction(line, ctx.spend);
                  const monetized = line.kind !== "non_monetary" && face > 0;
                  const counted = !monetized || !checked ? 0 : Math.round(face * util);

                  return (
                    <TableCell
                      key={card.id}
                      className={cn(
                        "align-top",
                        colIdx % 2 === 1 && "bg-muted/25 dark:bg-zinc-900/25",
                      )}
                    >
                      <div className="space-y-2">
                        <p className="font-mono text-sm text-foreground">
                          {monetized ? formatMoney(face) : "—"}
                          {monetized ? (
                            <span className="block text-[10px] font-normal text-muted-foreground">
                              face / yr
                            </span>
                          ) : null}
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          <Checkbox
                            id={bk}
                            checked={checked}
                            onCheckedChange={(c) => onBenefitIncludedChange(bk, c === true)}
                            aria-label={`Count ${line.label}`}
                          />
                          <Label htmlFor={bk} className="cursor-pointer text-xs text-muted-foreground">
                            Value
                          </Label>
                        </div>
                        {monetized && checked ? (
                          <p className="text-[10px] text-muted-foreground">
                            Modeled{" "}
                            <span className="font-mono text-foreground/90">{formatMoney(counted)}</span>
                            / yr
                          </p>
                        ) : null}
                        {line.requireOptIn ? (
                          <p className="text-[10px] text-muted-foreground">
                            Opt-in perk ($0 unless checked)
                          </p>
                        ) : null}
                      </div>
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
