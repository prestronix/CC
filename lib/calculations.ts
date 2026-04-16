import {
  benefitKey,
  CARDS,
  type BenefitLine,
  type CardDefinition,
} from "@/constants/cardData";

export type SpendCategory =
  | "rentMortgage"
  | "dining"
  | "travel"
  | "groceries"
  | "other"
  | "digitalSubscriptions"
  | "apparelMonthly";

export interface MonthlySpend {
  rentMortgage: number;
  dining: number;
  travel: number;
  groceries: number;
  other: number;
  /** Streaming / software / news — drives Amex digital credit & Chase bundle fit */
  digitalSubscriptions: number;
  /** Apparel / sportswear — proxy for Lululemon credit & Edit-style lifestyle credits */
  apparelMonthly: number;
}

export interface CalculatorContext {
  spend: MonthlySpend;
  mortgageMode: boolean;
  /** `${cardId}__${benefitId}` (see `benefitKey`) → counts toward modeled $ ROI */
  benefitIncluded: Record<string, boolean>;
}

const cardById = Object.fromEntries(CARDS.map((c) => [c.id, c])) as Record<
  string,
  CardDefinition
>;

function cadenceMultiplier(cadence: BenefitLine["cadence"]): number {
  if (!cadence) return 1;
  if (cadence === "monthly") return 12;
  if (cadence === "quarterly") return 4;
  if (cadence === "semi-annual") return 2;
  return 1;
}

export function benefitFaceAnnualUsd(line: BenefitLine): number {
  if (line.annualUsd != null) return line.annualUsd;
  if (line.amount != null && line.cadence) return line.amount * cadenceMultiplier(line.cadence);
  return 0;
}

function spendSliceSum(spend: MonthlySpend, keys: string[] | undefined): number {
  if (!keys?.length) return 0;
  return keys.reduce((acc, k) => acc + (spend[k as keyof MonthlySpend] as number), 0);
}

/** 0–1 scale for how much of a benefit’s face value your spend can realistically absorb */
export function benefitUtilizationFraction(line: BenefitLine, spend: MonthlySpend): number {
  if (line.kind === "non_monetary") return 0;
  if (line.kind === "passive_value") return 1;
  if (!line.utilization) return 1;
  if (!Array.isArray(line.utilization.keys)) return 1;
  const sum = spendSliceSum(spend, line.utilization.keys);
  return Math.min(1, sum / Math.max(1, line.utilization.monthlyNeed));
}

export function modeledAnnualBenefitsUsd(card: CardDefinition, ctx: CalculatorContext): number {
  const { spend, benefitIncluded } = ctx;
  const included = benefitIncluded ?? {};
  let total = 0;
  for (const line of card.benefits) {
    const key = benefitKey(card.id, line.id);
    const userOn = line.requireOptIn ? included[key] === true : included[key] !== false;
    if (!userOn) continue;
    if (line.kind === "non_monetary") continue;
    const face = benefitFaceAnnualUsd(line);
    total += face * benefitUtilizationFraction(line, spend);
  }
  return total;
}

/** Non-housing spend that counts toward Bilt’s $500/mo gate when mortgage modeling is on. */
export function biltQualifyingNonHousing(spend: MonthlySpend): number {
  return (
    spend.other +
    spend.dining +
    spend.travel +
    spend.digitalSubscriptions +
    spend.apparelMonthly
  );
}

/** True only when mortgage gate is modeled ON and qualifying non-housing spend clears the bar. */
export function biltMortgagePointsEligible(
  spend: MonthlySpend,
  mortgageMode: boolean,
): boolean {
  if (!mortgageMode) return false;
  return biltQualifyingNonHousing(spend) >= 500;
}

export function biltAnnualHousingPoints(
  spend: MonthlySpend,
  mortgageMode: boolean,
): number {
  const bilt = cardById["bilt"];
  if (!bilt) return 0;
  if (!biltMortgagePointsEligible(spend, mortgageMode)) return 0;
  return Math.min(
    spend.rentMortgage * 12 * (bilt.earn.rentMortgage ?? 0),
    bilt.rentMortgageAnnualCap ?? Infinity,
  );
}

export function annualNonHousingPointsForCard(
  card: CardDefinition,
  ctx: CalculatorContext,
): number {
  return pointsPerYearForCard(card, {
    ...ctx,
    spend: { ...ctx.spend, rentMortgage: 0 },
  });
}

export function annualHousingPointsForCard(
  card: CardDefinition,
  ctx: CalculatorContext,
): number {
  if (card.id !== "bilt" && card.id !== "bilt-palladium") return 0;
  return biltAnnualHousingPoints(ctx.spend, ctx.mortgageMode);
}

function travelEarnMultiplier(card: CardDefinition): number {
  if (card.earn.hotelsCars != null && card.earn.flights != null) {
    return (card.earn.hotelsCars + card.earn.flights) / 2;
  }
  if (card.earn.flightsHotels != null) return card.earn.flightsHotels;
  if (card.earn.travel != null) return card.earn.travel;
  if (card.earn.everything != null) return card.earn.everything;
  return 1;
}

export function pointsPerYearForCard(
  card: CardDefinition,
  ctx: CalculatorContext,
): number {
  const { spend, mortgageMode } = ctx;
  const m = 12;
  const otherBucket = spend.other + spend.digitalSubscriptions + spend.apparelMonthly;

  let pts = 0;

  if (card.id === "bilt" || card.id === "bilt-palladium") {
    pts += biltAnnualHousingPoints(spend, mortgageMode);
    pts += spend.dining * m * (card.earn.dining ?? 1);
    pts += spend.travel * m * (card.earn.travel ?? 1);
    pts += spend.groceries * m * (card.earn.other ?? 1);
    pts += otherBucket * m * (card.earn.other ?? 1);
    return pts;
  }

  const tMult = travelEarnMultiplier(card);
  pts += spend.travel * m * tMult;
  pts += spend.dining * m * (card.earn.dining ?? card.earn.everything ?? 1);
  pts +=
    spend.groceries * m * (card.earn.groceries ?? card.earn.everything ?? 1);
  pts += otherBucket * m * (card.earn.other ?? card.earn.everything ?? 1);
  return pts;
}

export function netAnnualValue(card: CardDefinition, ctx: CalculatorContext): number {
  const pts = pointsPerYearForCard(card, ctx);
  const pointsDollars = pts * card.floorRedemptionUsdPerPoint;
  const benefits = modeledAnnualBenefitsUsd(card, ctx);
  return pointsDollars + benefits - card.annualFee;
}

export function netAnnualValueById(cardId: string, ctx: CalculatorContext): number {
  const card = cardById[cardId];
  if (!card) return 0;
  return netAnnualValue(card, ctx);
}

export function pointsValueAnnual(card: CardDefinition, ctx: CalculatorContext): number {
  return pointsPerYearForCard(card, ctx) * card.floorRedemptionUsdPerPoint;
}

export function biltMortgageHighlight(
  spend: MonthlySpend,
  mortgageMode: boolean,
): {
  qualifying: boolean;
  shortfall: number;
  monthlyRentPts: number;
  annualRentPts: number;
} {
  const card = cardById["bilt"];
  const eligible = biltMortgagePointsEligible(spend, mortgageMode);
  const annualPts = biltAnnualHousingPoints(spend, mortgageMode);
  const q = biltQualifyingNonHousing(spend);
  if (!card) {
    return {
      qualifying: eligible,
      shortfall: mortgageMode ? Math.max(0, 500 - q) : 0,
      monthlyRentPts: 0,
      annualRentPts: annualPts,
    };
  }
  return {
    qualifying: eligible,
    shortfall: mortgageMode ? Math.max(0, 500 - q) : 0,
    monthlyRentPts:
      eligible && annualPts > 0
        ? Math.min(spend.rentMortgage * 1, (card.rentMortgageAnnualCap ?? Infinity) / 12)
        : 0,
    annualRentPts: annualPts,
  };
}

function refinedUtility(card: CardDefinition | undefined, key: "lounge" | "rental"): boolean {
  if (!card?.utilities?.length) return false;
  const blob = card.utilities.join(" ").toLowerCase();
  if (key === "lounge") {
    return (
      blob.includes("lounge") ||
      blob.includes("priority pass") ||
      blob.includes("centurion")
    );
  }
  return blob.includes("primary rental") || blob.includes("cdw");
}

export function portfolioNetRoi(
  ownedIds: string[],
  ctx: CalculatorContext,
): { total: number; allocationNote: string } {
  if (ownedIds.length === 0) return { total: 0, allocationNote: "No cards selected." };

  let totalPointsValue = 0;
  const owned = ownedIds.map((id) => cardById[id]).filter(Boolean);

  const categories: SpendCategory[] = [
    "rentMortgage",
    "dining",
    "travel",
    "groceries",
    "other",
    "digitalSubscriptions",
    "apparelMonthly",
  ];

  for (const cat of categories) {
    let best: { id: string; pts: number } | null = null;
    for (const c of owned) {
      const baseZero: MonthlySpend = {
        rentMortgage: 0,
        dining: 0,
        travel: 0,
        groceries: 0,
        other: 0,
        digitalSubscriptions: 0,
        apparelMonthly: 0,
      };
      const tmpCtx: CalculatorContext = {
        ...ctx,
        spend: {
          ...baseZero,
          [cat]: ctx.spend[cat],
        },
      };
      const pts = pointsPerYearForCard(c, tmpCtx);
      if (!best || pts > best.pts) best = { id: c.id, pts };
    }
    if (best) {
      const winner = cardById[best.id];
      if (winner) totalPointsValue += best.pts * winner.floorRedemptionUsdPerPoint;
    }
  }

  let fees = 0;
  let benefits = 0;
  for (const c of owned) {
    fees += c.annualFee;
    benefits += modeledAnnualBenefitsUsd(c, ctx);
  }

  return {
    total: totalPointsValue + benefits - fees,
    allocationNote:
      "Spend slices include digital + apparel. Housing points are Bilt-only. Benefits $ use your sliders + checked rows.",
  };
}

export interface Recommendation {
  suggestedCardIds: string[];
  headline: string;
  reason: string;
  deltaVsCurrent: number;
  fillsUtility?: string;
}

function soloPortfolioRoi(cardId: string, ctx: CalculatorContext): number {
  return portfolioNetRoi([cardId], ctx).total;
}

/** Suggest cards from any starting portfolio (0, 1, or 2+ owned). */
export function recommendCards(ownedIds: string[], ctx: CalculatorContext): Recommendation {
  const unique = [...new Set(ownedIds.filter(Boolean))];

  if (unique.length === 0) {
    const ranked = [...CARDS]
      .map((c) => ({ id: c.id, net: soloPortfolioRoi(c.id, ctx) }))
      .sort((a, b) => b.net - a.net);
    const top = ranked.slice(0, 3).map((r) => r.id);
    return {
      suggestedCardIds: top,
      headline: "Cold start — top standalone products",
      reason:
        "You have not marked any cards as owned. Rankings use each product alone with your spend sliders, checked benefits, and utilization on statement credits.",
      deltaVsCurrent: ranked[0]?.net ?? 0,
    };
  }

  if (unique.length === 1) {
    const base = portfolioNetRoi(unique, ctx).total;
    const hasLounge = unique.some((id) => refinedUtility(cardById[id], "lounge"));
    const hasRental = unique.some((id) => refinedUtility(cardById[id], "rental"));

    let best: { id: string; delta: number; utility?: string } | null = null;
    for (const candidate of CARDS) {
      if (unique.includes(candidate.id)) continue;
      const duo = [...unique, candidate.id];
      const newTotal = portfolioNetRoi(duo, ctx).total;
      const delta = newTotal - base;
      const addsLounge = refinedUtility(candidate, "lounge") && !hasLounge;
      const addsRental = refinedUtility(candidate, "rental") && !hasRental;
      const passes = delta > 200 || addsLounge || addsRental;
      if (!passes) continue;
      const util = addsLounge ? "Lounges" : addsRental ? "Primary rental CDW" : undefined;
      if (!best || delta > best.delta) best = { id: candidate.id, delta, utility: util };
    }

    if (!best) {
      const fallback = CARDS.find((c) => !unique.includes(c.id));
      return {
        suggestedCardIds: fallback ? [fallback.id] : [],
        headline: "Second card — marginal lift under threshold",
        reason:
          "No add cleared the $200 portfolio lift with your current sliders and benefit checkboxes. Consider raising travel/dining or enabling credits you truly use, then re-run.",
        deltaVsCurrent: 0,
      };
    }

    return {
      suggestedCardIds: [best.id],
      headline: "Second card pick",
      reason: `Adding ${cardById[best.id]?.name ?? "that card"} improves modeled portfolio net by ~$${Math.round(best.delta)} / yr vs a single-card wallet.`,
      deltaVsCurrent: best.delta,
      fillsUtility: best.utility,
    };
  }

  if (unique.length === 2) {
    const baseline = portfolioNetRoi(unique, ctx).total;
    const hasLounge = unique.some((id) => refinedUtility(cardById[id], "lounge"));
    const hasRental = unique.some((id) => refinedUtility(cardById[id], "rental"));

    let best: Recommendation | null = null;

    for (const candidate of CARDS) {
      if (unique.includes(candidate.id)) continue;
      const trio = [...unique, candidate.id];
      const newTotal = portfolioNetRoi(trio, ctx).total;
      const delta = newTotal - baseline;
      const addsLounge = refinedUtility(candidate, "lounge") && !hasLounge;
      const addsRental = refinedUtility(candidate, "rental") && !hasRental;
      const utilityGap = addsLounge || addsRental;
      const passes = delta > 200 || utilityGap;
      if (!passes) continue;

      const reasonParts: string[] = [];
      if (delta > 200) {
        reasonParts.push(
          `Marginal portfolio ROI improves by about $${Math.round(delta)} / yr vs your two-card setup.`,
        );
      } else if (utilityGap) {
        reasonParts.push(
          "Marginal dollars are modest, but this card fills a coverage gap in your pair.",
        );
      }
      if (addsLounge) reasonParts.push("Adds lounge access you do not currently cover.");
      if (addsRental)
        reasonParts.push("Adds primary rental car coverage vs your current pair.");

      const prevDelta = best?.deltaVsCurrent ?? -Infinity;
      const prevUtility = !!best?.fillsUtility;
      const rank =
        delta > prevDelta + 1e-6 ||
        (Math.abs(delta - prevDelta) < 1e-6 && utilityGap && !prevUtility);

      if (rank) {
        best = {
          suggestedCardIds: [candidate.id],
          headline: "Third card pick",
          reason: reasonParts.join(" "),
          deltaVsCurrent: delta,
          fillsUtility: addsLounge ? "Lounges" : addsRental ? "Primary rental CDW" : undefined,
        };
      }
    }

    return (
      best ?? {
        suggestedCardIds: [],
        headline: "Third card — no clear add",
        reason:
          "No third card clears the $200 marginal ROI bar while filling a meaningful utility gap with your current inputs.",
        deltaVsCurrent: 0,
      }
    );
  }

  return {
    suggestedCardIds: [],
    headline: "Three or more cards marked",
    reason:
      "This engine is tuned for 0–2 owned cards. Uncheck extras down to your core one or two products to get a targeted add, or clear all for a cold-start ranking.",
    deltaVsCurrent: 0,
  };
}

/** @deprecated use recommendCards */
export function recommendThirdCard(ownedIds: string[], ctx: CalculatorContext): Recommendation {
  return recommendCards(ownedIds, ctx);
}

export { cardById, CARDS };
