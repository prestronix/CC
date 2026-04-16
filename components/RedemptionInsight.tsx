"use client";

import { ExternalLink } from "lucide-react";
import { CARDS } from "@/constants/cardData";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function RedemptionInsight() {
  return (
    <div className="light-panel-sheen space-y-8 rounded-xl border border-border/90 bg-card/90 p-6 shadow-sm ring-1 ring-primary/10 backdrop-blur-sm dark:border-zinc-800/80 dark:bg-zinc-950/40 dark:ring-white/[0.04]">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Step 6 · Official terms &amp; floor redemption
        </p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
          Program terms and guaranteed floor value
        </h2>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          This comparison values points only at each issuer&apos;s{" "}
          <strong>lowest published fixed-value</strong> redemption rate from the linked program
          materials. There are <strong>no</strong> transfer-partner estimates, average redemption
          benchmarks, or other speculative point valuations in the model.
        </p>
        <p className="mt-3 max-w-3xl text-xs leading-relaxed text-muted-foreground">
          You must read the current Terms &amp; Conditions or Rewards Program Agreement for your own
          account. Links below are starting points only; issuers move URLs and update agreements
          without notice.
        </p>
      </div>

      <div className="overflow-hidden rounded-lg border border-border dark:border-zinc-800">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent dark:border-zinc-800">
              <TableHead className="text-foreground/90">Product</TableHead>
              <TableHead className="w-28 text-muted-foreground">Floor</TableHead>
              <TableHead className="min-w-[200px] text-muted-foreground">Issuer note (floor)</TableHead>
              <TableHead className="w-40 text-muted-foreground">Terms</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {CARDS.map((card) => (
              <TableRow key={card.id} className="border-border/80 dark:border-zinc-800/80">
                <TableCell className="align-top font-medium text-foreground">{card.name}</TableCell>
                <TableCell className="align-top font-mono text-sm tabular-nums text-foreground/90">
                  {(card.floorRedemptionUsdPerPoint * 100).toFixed(2)}¢/pt
                </TableCell>
                <TableCell className="align-top text-xs leading-relaxed text-muted-foreground">
                  {card.floorRedemptionLegalNote}
                </TableCell>
                <TableCell className="align-top">
                  <a
                    href={card.programTermsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-2 hover:underline"
                  >
                    Program terms
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-80" />
                  </a>
                  <div className="mt-2">
                    <a
                      href={card.productUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                    >
                      Product page
                    </a>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
