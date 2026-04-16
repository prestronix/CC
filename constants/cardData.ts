export type CreditCadence = "monthly" | "quarterly" | "semi-annual" | "annual";

/** Unified benefit row: statement credits, modeled subscription value, or non-$ perks. */
export type BenefitKind =
  | "statement_credit"
  | "subscription_value"
  | "passive_value"
  | "non_monetary";

export interface BenefitLine {
  id: string;
  label: string;
  kind: BenefitKind;
  amount?: number;
  cadence?: CreditCadence;
  annualUsd?: number;
  useItOrLoseIt: boolean;
  notes?: string;
  /** Long-form eligible merchants / programs (shown in benefit tables) */
  vendorDetails?: string;
  /** Spend proxy for how much of the modeled $ you are likely to realize */
  utilization?: { keys: string[]; monthlyNeed: number };
  /** Protections / access — off by default; check to track (still $0 in model unless annualUsd) */
  requireOptIn?: boolean;
}

export interface CardDefinition {
  id: string;
  issuer: string;
  name: string;
  annualFee: number;
  productUrl: string;
  /** Official rewards / cardmember program terms (primary legal reference). */
  programTermsUrl: string;
  /**
   * Floor USD credited per point/mile when converting earnings to dollars — lowest published
   * fixed-value redemption in program materials (no transfer or partner premiums).
   */
  floorRedemptionUsdPerPoint: number;
  /** How the floor maps to issuer wording (verify against your current agreement). */
  floorRedemptionLegalNote: string;
  pointsProgram: "MR" | "UR" | "Venture" | "Bilt";
  earn: {
    flightsHotels?: number;
    hotelsCars?: number;
    flights?: number;
    dining?: number;
    travel?: number;
    groceries?: number;
    other?: number;
    rentMortgage?: number;
    everything?: number;
  };
  rentMortgageAnnualCap?: number;
  benefits: BenefitLine[];
  utilities: string[];
  pros: string[];
  cons: string[];
}

/** Annual fee for Bilt Palladium tier (aligns with `bilt-palladium` card row). */
export const BILT_PALLADIUM_FEE = 495;

export const CARDS: CardDefinition[] = [
  {
    id: "amex-platinum",
    issuer: "American Express",
    name: "Platinum Card",
    annualFee: 895,
    productUrl: "https://www.americanexpress.com/us/credit-cards/card/platinum/",
    programTermsUrl:
      "https://www.americanexpress.com/us/rewards-info/membership-rewards/terms.html",
    floorRedemptionUsdPerPoint: 0.006,
    floorRedemptionLegalNote:
      "Membership Rewards® terms describe minimum values for certain fixed-value redemptions (often cited around 0.6¢/pt for qualifying uses). This model uses that published floor only—confirm each redemption path in the current Program Terms.",
    pointsProgram: "MR",
    earn: { flightsHotels: 5 },
    benefits: [
      {
        id: "amex-lululemon",
        label: "Lululemon statement credit",
        kind: "statement_credit",
        amount: 75,
        cadence: "quarterly",
        useItOrLoseIt: true,
        notes: "~$300/yr when each $75 calendar quarter is maxed; enrollment required.",
        utilization: { keys: ["apparelMonthly"], monthlyNeed: 75 },
        vendorDetails:
          "U.S. Lululemon full-price stores & lululemon.com (outlets excluded unless Amex explicitly includes them). Charge must post from eligible merchant after enrollment. Quarterly windows reset on issuer calendar (typically Jan 1 / Apr 1 / Jul 1 / Oct 1).",
      },
      {
        id: "amex-hotel",
        label: "The Hotel Collection & Fine Hotels + Resorts® credit",
        kind: "statement_credit",
        amount: 200,
        cadence: "semi-annual",
        useItOrLoseIt: true,
        utilization: { keys: ["travel"], monthlyNeed: 250 },
        vendorDetails:
          "Prepaid Fine Hotels + Resorts® or The Hotel Collection bookings of 2+ nights via Amex Travel (or other eligible prepaid hotel charges per terms). FHR perks (breakfast, experience credit, upgrade when available) vary by property.",
      },
      {
        id: "amex-resy",
        label: "Resy dining statement credit",
        kind: "statement_credit",
        amount: 100,
        cadence: "quarterly",
        useItOrLoseIt: true,
        utilization: { keys: ["dining"], monthlyNeed: 200 },
        vendorDetails:
          "Resy Global Dining Network — thousands of U.S. restaurants; check Resy / Amex app for eligible locations. Enrollment required. Modeled as $100/quarter ≈ $400/yr face — confirm your account’s current cap.",
      },
      {
        id: "amex-digital",
        label: "Digital Entertainment credit",
        kind: "statement_credit",
        amount: 25,
        cadence: "monthly",
        useItOrLoseIt: true,
        notes: "Enrollment required; eligible merchants rotate — verify Amex benefits page.",
        utilization: { keys: ["digitalSubscriptions"], monthlyNeed: 25 },
        vendorDetails:
          "Examples often cited by Amex: Disney+, Hulu, ESPN+, Peacock, Paramount+, The New York Times, The Wall Street Journal, YouTube Premium / YouTube TV, Audible, SiriusXM, Kindle Unlimited, Apple TV+ (when billed as eligible), etc. Merchant strings must match Amex eligibility at charge time.",
      },
      {
        id: "amex-uber",
        label: "Uber / Uber Eats cash & credits",
        kind: "statement_credit",
        annualUsd: 200,
        useItOrLoseIt: true,
        notes: "Monthly Uber Cash pools + larger December chunk — modeled as $200/yr face.",
        utilization: { keys: ["travel", "dining", "other"], monthlyNeed: 200 },
        vendorDetails:
          "Add Platinum to Uber wallet. Eligible Uber & Uber Eats U.S. charges. Monthly amounts are use-it-or-lose-it except modeled December booster per issuer materials.",
      },
      {
        id: "amex-airline",
        label: "Airline incidental fee credit",
        kind: "statement_credit",
        amount: 200,
        cadence: "annual",
        useItOrLoseIt: false,
        utilization: { keys: ["travel"], monthlyNeed: 150 },
        vendorDetails:
          "Select one U.S. airline per calendar year (changes usually only in January window). Bags, seats, lounge day passes on that carrier, in-flight food/drink — not airfare tickets. Enrollment + airline selection required.",
      },
      {
        id: "amex-equinox",
        label: "Equinox / Equinox+ credit (when active on account)",
        kind: "statement_credit",
        annualUsd: 300,
        useItOrLoseIt: true,
        utilization: { keys: ["apparelMonthly", "other"], monthlyNeed: 150 },
        vendorDetails:
          "Equinox All Access, Destination, E by Equinox memberships billed by Equinox; Equinox+ digital membership in the U.S. Enrollment required. Benefit has changed over time — confirm in your Platinum portal.",
      },
      {
        id: "amex-clear",
        label: "CLEAR® Plus membership credit",
        kind: "statement_credit",
        annualUsd: 199,
        useItOrLoseIt: false,
        utilization: { keys: ["travel"], monthlyNeed: 100 },
        vendorDetails:
          "CLEAR membership billed to Platinum. Useful at participating U.S. airports with CLEAR lanes; family add-ons may price differently.",
      },
      {
        id: "amex-purchase-protection",
        label: "Purchase protection",
        kind: "non_monetary",
        useItOrLoseIt: false,
        requireOptIn: true,
        vendorDetails:
          "Covers theft / accidental damage on eligible purchases for limited window; per-claim & per-account caps; many commercial-use and vehicle exclusions.",
      },
      {
        id: "amex-extended-warranty",
        label: "Extended warranty",
        kind: "non_monetary",
        useItOrLoseIt: false,
        requireOptIn: true,
        vendorDetails:
          "Extends eligible U.S. manufacturer warranties ≤5 years by up to 1 additional year on covered purchases charged to the card.",
      },
      {
        id: "amex-cell",
        label: "Cell phone protection",
        kind: "non_monetary",
        useItOrLoseIt: false,
        requireOptIn: true,
        vendorDetails:
          "When eligible U.S. wireless bill is paid with Platinum each month — covers theft/damage per terms; deductible applies.",
      },
      {
        id: "amex-event-access",
        label: "By Invitation Only® & ticket presales",
        kind: "non_monetary",
        useItOrLoseIt: false,
        requireOptIn: true,
        vendorDetails:
          "Curated events (dining, sports, fashion); Amex Early Access / Preferred Seating on select Ticketmaster / AXS / SeatGeek shows; occasional Fanatics / team shop offers.",
      },
      {
        id: "amex-global-assist",
        label: "Premium Global Assist Hotline",
        kind: "non_monetary",
        useItOrLoseIt: false,
        requireOptIn: true,
        vendorDetails:
          "24/7 coordination when traveling 100+ miles from home — medical / legal / passport / emergency cash wires (fees apply) / translation referrals. You pay third parties.",
      },
      {
        id: "amex-lounge-network",
        label: "Global Lounge Collection™",
        kind: "non_monetary",
        useItOrLoseIt: false,
        requireOptIn: true,
        vendorDetails:
          "Centurion® Lounge, Centurion® Studio Partner Escape lounges, Delta Sky Club® same-day Delta ticket, Lufthansa / Swiss / Austrian lounges with same-day LH Group ticket, select Plaza Premium lounges, Priority Pass™ Select (enrollment required; experiences locations excluded per terms).",
      },
      {
        id: "amex-hotel-status",
        label: "Marriott Bonvoy™ Gold Elite & Hilton Honors™ Gold",
        kind: "non_monetary",
        useItOrLoseIt: false,
        requireOptIn: true,
        vendorDetails:
          "Enrollment via Amex Benefits. Gold status lives in Marriott / Hilton accounts — not a statement credit.",
      },
    ],
    utilities: [
      "Global Lounge Collection (Centurion, Delta when flying Delta, Priority Pass select)",
      "Fine Hotels & Resorts / The Hotel Collection perks",
      "Marriott / Hilton Gold (enrollment required)",
      "No foreign transaction fees (on Platinum charge)",
    ],
    pros: [
      "Best for international business class via transfer partners",
      "Strong lounge footprint (Centurion, Delta)",
      "High upside when maximizing statement credits",
    ],
    cons: [
      "Credits are fragmented and many are use-it-or-lose-it",
      "High annual fee even after credits",
      "Weak everyday multipliers outside flights/hotels",
    ],
  },
  {
    id: "csr",
    issuer: "Chase",
    name: "Sapphire Reserve",
    annualFee: 795,
    productUrl:
      "https://creditcards.chase.com/rewards-credit-cards/sapphire/reserve",
    programTermsUrl: "https://www.chase.com/legal/disclosures/ultimate-rewards-program-agreement",
    floorRedemptionUsdPerPoint: 0.01,
    floorRedemptionLegalNote:
      "Chase Ultimate Rewards® program materials state each point is worth $0.01 for cash back and other direct cash-equivalent redemptions unless a different rate applies to the option you choose. See the Ultimate Rewards Program Agreement in effect for your account.",
    pointsProgram: "UR",
    earn: { hotelsCars: 10, flights: 5, dining: 3 },
    benefits: [
      {
        id: "csr-travel",
        label: "Annual travel credit",
        kind: "statement_credit",
        amount: 300,
        cadence: "annual",
        useItOrLoseIt: false,
        utilization: { keys: ["travel"], monthlyNeed: 200 },
        vendorDetails:
          "Automatically applies to eligible purchases in the travel category (airlines, hotels, trains, rental cars, parking, tolls, etc.) until the $300 annual pool is exhausted — see Chase category guide. Not restricted to Chase Travel portal for this pool.",
      },
      {
        id: "csr-edit",
        label: "The Edit (lifestyle) credit",
        kind: "statement_credit",
        amount: 500,
        cadence: "semi-annual",
        useItOrLoseIt: true,
        utilization: { keys: ["other", "dining", "digitalSubscriptions", "apparelMonthly"], monthlyNeed: 350 },
        vendorDetails:
          "Semi-annual $250-style pools (issuer names vary). Typical participating brands Chase has marketed: Lululemon, Apple (hardware/services when eligible), Nordstrom, Dyson, Soho House membership, Peloton hardware, Oura, Tumi, and more — list rotates; always pay through Chase-offered links / merchant list in the Chase app.",
      },
      {
        id: "csr-dining",
        label: "Sapphire Reserve dining credit",
        kind: "statement_credit",
        amount: 300,
        cadence: "semi-annual",
        useItOrLoseIt: true,
        utilization: { keys: ["dining"], monthlyNeed: 250 },
        vendorDetails:
          "Participating U.S. restaurants & delivery (DoorDash, Shake Shack, Sweetgreen, etc. — exact list in Chase benefits). Usually two $150-style credits per year; enrollment may be required.",
      },
      {
        id: "csr-doordash",
        label: "DoorDash DashPass & monthly credits (when active)",
        kind: "subscription_value",
        annualUsd: 120,
        useItOrLoseIt: false,
        notes: "Illustrative value if you use DashPass + monthly promos — confirm current Chase offer.",
        utilization: { keys: ["dining", "other"], monthlyNeed: 200 },
        vendorDetails:
          "DashPass waives delivery fees on eligible orders; Chase has historically bundled monthly DoorDash / Caviar credits — amounts and duration change; enrollment in Chase offer required.",
      },
      {
        id: "csr-walmart-plus",
        label: "Complimentary Walmart+ membership",
        kind: "subscription_value",
        annualUsd: 98,
        useItOrLoseIt: false,
        notes: "~$98/yr replacement value; enrollment & terms apply",
        utilization: { keys: ["groceries", "other"], monthlyNeed: 300 },
        vendorDetails:
          "Walmart+ includes free grocery delivery from store ($35 min), free shipping on Walmart.com, Paramount+ stream, fuel discounts at Exxon/Mobil & Murphy USA subject to Walmart+ terms.",
      },
      {
        id: "csr-paramount",
        label: "Complimentary Paramount+ (tier per Chase terms)",
        kind: "subscription_value",
        annualUsd: 72,
        useItOrLoseIt: false,
        notes: "~$72/yr illustrative OTT value",
        utilization: { keys: ["digitalSubscriptions", "other"], monthlyNeed: 25 },
        vendorDetails:
          "Often bundled with Walmart+ or Sapphire partner tiles — tier (Essential vs SHOWTIME) depends on current Chase / Paramount agreement.",
      },
      {
        id: "csr-apple-services",
        label: "Apple Services (Music / TV+ / other bundles per current Chase offer)",
        kind: "subscription_value",
        annualUsd: 120,
        useItOrLoseIt: false,
        notes: "~$120/yr illustrative; offer rotates — verify issuer page",
        utilization: { keys: ["digitalSubscriptions"], monthlyNeed: 15 },
        vendorDetails:
          "Chase has rotated Apple Music / TV+ / Arcade / Fitness+ credits — activation via Chase Mobile® / website; purchases must bill as eligible Apple services.",
      },
      {
        id: "csr-lounge",
        label: "Priority Pass™ Select lounges",
        kind: "non_monetary",
        useItOrLoseIt: false,
        requireOptIn: true,
        vendorDetails:
          "1,300+ participating lounges / restaurants (non-lounge airport restaurants where offered). Enrollment required; guest fees may apply per visit.",
      },
      {
        id: "csr-primary-rental",
        label: "Primary auto rental CDW",
        kind: "non_monetary",
        useItOrLoseIt: false,
        requireOptIn: true,
        vendorDetails:
          "Covers theft / damage on rentals ≤31 days when you decline the agency CDW and pay with Reserve in most countries (exclusions: e.g. Italy, Australia, NZ — read guide).",
      },
      {
        id: "csr-purchase-protection",
        label: "Purchase protection",
        kind: "non_monetary",
        useItOrLoseIt: false,
        notes: "Damage / theft on covered purchases; limits apply",
        requireOptIn: true,
      },
      {
        id: "csr-return-protection",
        label: "Return protection",
        kind: "non_monetary",
        useItOrLoseIt: false,
        requireOptIn: true,
      },
      {
        id: "csr-trip-protections",
        label: "Trip delay / cancellation / baggage (when trip on card)",
        kind: "non_monetary",
        useItOrLoseIt: false,
        notes: "Valuable for frequent flyers — not monetized in this grid",
        requireOptIn: true,
      },
    ],
    utilities: [
      "Priority Pass lounge access",
      "Primary rental car CDW (most territories) when paid with card",
      "Strong travel protections when trip charged to card",
    ],
    pros: [
      "High floor value via Chase Travel portal redemptions",
      "Primary rental car coverage is a practical differentiator",
      "Broad transfer partner set with strong Hyatt pathway",
    ],
    cons: [
      "Credits can be merchant/category constrained vs cash",
      "Annual fee stepped up materially in 2026",
      "Everyday multipliers are good but not best-in-class for groceries",
    ],
  },
  {
    id: "venture-x",
    issuer: "Capital One",
    name: "Venture X",
    annualFee: 395,
    productUrl: "https://capitalone.com/credit-cards/venture-x/",
    programTermsUrl: "https://www.capitalone.com/legal/credit-cards/rewards/",
    floorRedemptionUsdPerPoint: 0.01,
    floorRedemptionLegalNote:
      "Capital One miles applied as a fixed-value credit toward eligible purchases are commonly stated at one cent per mile in Rewards Program terms; confirm the rate for your redemption method in the agreement that governs your account.",
    pointsProgram: "Venture",
    earn: { hotelsCars: 10, flights: 5, everything: 2 },
    benefits: [
      {
        id: "vx-travel",
        label: "Capital One Travel credit",
        kind: "statement_credit",
        amount: 300,
        cadence: "annual",
        useItOrLoseIt: false,
        notes: "Portal-locked",
        utilization: { keys: ["travel"], monthlyNeed: 200 },
        vendorDetails:
          "Applies to hotels + car rentals booked in Capital One Travel; flights only when packaged per portal rules. Price-drop protection / free price match on hotels (issuer caps) when booked via portal.",
      },
      {
        id: "vx-anniversary",
        label: "Anniversary bonus miles",
        kind: "passive_value",
        annualUsd: 100,
        useItOrLoseIt: false,
        notes: "~10k miles @ ~1¢ modeled",
        vendorDetails:
          "Miles post each account anniversary after annual fee bills per Capital One Rewards Program terms.",
      },
      {
        id: "vx-lounge",
        label: "Capital One & Priority Pass lounges",
        kind: "non_monetary",
        useItOrLoseIt: false,
        requireOptIn: true,
        vendorDetails:
          "Capital One Lounge / Landings access + Priority Pass Select (enrollment). Guest policies differ by location; exclude non-lounge “experiences” unless issuer includes them.",
      },
      {
        id: "vx-hertz",
        label: "Hertz President’s Circle® status",
        kind: "non_monetary",
        useItOrLoseIt: false,
        requireOptIn: true,
        vendorDetails:
          "Enrollment via Capital One; skip-the-counter / wider car class upgrades subject to Hertz availability and President’s Circle rules.",
      },
      {
        id: "vx-cell",
        label: "Cell phone protection (pay wireless bill on card)",
        kind: "non_monetary",
        useItOrLoseIt: false,
        requireOptIn: true,
        vendorDetails:
          "Covers lines on monthly wireless bill paid with Venture X — theft / damage / involuntary disconnect per guide; deductible & limits apply.",
      },
    ],
    utilities: [
      "Capital One Lounge / Priority Pass (enrollment/terms apply)",
      "Hertz President's Circle (enrollment)",
      "Cell phone protection (when monthly bill paid on card)",
    ],
    pros: [
      "Simple, effective 2× on virtually all non-bonus spend",
      "Lower annual fee than ultra-premium Chase or Amex flagships",
      "Capital One Lounges plus Priority Pass for solid airport coverage",
    ],
    cons: [
      "Minimal merchant-specific statement credits vs Amex or Chase",
      "Travel credits are limited to Capital One Travel portal bookings",
      "Transfer partner depth is narrower than Chase UR or Amex MR",
    ],
  },
  {
    id: "bilt",
    issuer: "Bilt",
    name: "Bilt Rewards",
    annualFee: 0,
    productUrl: "https://biltrewards.com/card",
    programTermsUrl: "https://www.biltrewards.com/terms",
    floorRedemptionUsdPerPoint: 0.01,
    floorRedemptionLegalNote:
      "Use the Bilt Rewards program rules in force for your account to find the lowest fixed-value redemption rate. This model assumes $0.01 per point only where the program guarantees that floor for a cash-equivalent path you select—verify before relying on the number.",
    pointsProgram: "Bilt",
    earn: { rentMortgage: 1, dining: 3, travel: 2, other: 1 },
    rentMortgageAnnualCap: 100_000,
    benefits: [
      {
        id: "bilt-lyft",
        label: "Lyft rideshare partnership (points multipliers when active)",
        kind: "non_monetary",
        useItOrLoseIt: false,
        requireOptIn: true,
        vendorDetails:
          "Bilt has historically offered bonus points on Lyft rides on Rent Day / linked accounts — multipliers change; link Bilt & Lyft in Bilt app.",
      },
      {
        id: "bilt-rent-day",
        label: "Rent Day promotions (2× points etc.)",
        kind: "non_monetary",
        useItOrLoseIt: false,
        requireOptIn: true,
        vendorDetails:
          "First of each month promotions (2× on non-rent spend caps, trivia, transfer bonuses). Read Bilt email each month — excluded from deterministic ROI math.",
      },
      {
        id: "bilt-purchase-protection",
        label: "Purchase protection (World Elite Mastercard®)",
        kind: "non_monetary",
        useItOrLoseIt: false,
        requireOptIn: true,
        vendorDetails:
          "Coverage for theft / damage on eligible purchases for limited period — refer to Mastercard guide to benefits for Bilt version.",
      },
    ],
    utilities: [
      "Rent/mortgage points without fee (when program requirements met)",
      "Rent Day promotions (periodic)",
    ],
    pros: [
      "Best-in-class for rent/mortgage points when qualified",
      "Hyatt transfers are a standout use case",
      "$0 annual fee on standard Bilt card (Palladium is separate tier)",
    ],
    cons: [
      "Bilt 2.0 adds tiers, Bilt Cash, and housing pay options—this model uses a simplified gate + flat earn; verify issuer rules",
      "Cap on rent/mortgage points (100k pts/yr in this sketch)",
      "Mortgage-mode gate here is educational only vs live qualification math",
    ],
  },
  {
    id: "bilt-palladium",
    issuer: "Bilt",
    name: "Bilt Rewards (Palladium)",
    annualFee: BILT_PALLADIUM_FEE,
    productUrl: "https://biltrewards.com/card",
    programTermsUrl: "https://www.biltrewards.com/terms",
    floorRedemptionUsdPerPoint: 0.01,
    floorRedemptionLegalNote:
      "Same Bilt Rewards points currency as the standard Bilt card; floor follows the program rules in force for your account (see terms link).",
    pointsProgram: "Bilt",
    earn: { rentMortgage: 1, dining: 3, travel: 2, other: 1 },
    rentMortgageAnnualCap: 100_000,
    benefits: [
      {
        id: "bilt-pd-lyft",
        label: "Lyft rideshare partnership (points multipliers when active)",
        kind: "non_monetary",
        useItOrLoseIt: false,
        requireOptIn: true,
        vendorDetails:
          "See Bilt Rewards program materials and your card agreement for current Lyft-linked earn rules.",
      },
      {
        id: "bilt-pd-rent-day",
        label: "Rent Day promotions (2× points etc.)",
        kind: "non_monetary",
        useItOrLoseIt: false,
        requireOptIn: true,
        vendorDetails:
          "See Bilt Rewards program rules for Rent Day mechanics; not dollar-credited in this floor model.",
      },
      {
        id: "bilt-pd-purchase-protection",
        label: "Purchase protection (World Elite Mastercard®)",
        kind: "non_monetary",
        useItOrLoseIt: false,
        requireOptIn: true,
        vendorDetails:
          "Refer to the Mastercard guide to benefits supplied with your Bilt product for coverage details.",
      },
      {
        id: "bilt-pd-anniversary-cash",
        label: "Annual Bilt Cash anniversary (after year 1)",
        kind: "passive_value",
        annualUsd: 200,
        useItOrLoseIt: false,
        notes: "Dollar amount and eligibility per Palladium cardmember materials; confirm in your agreement.",
      },
      {
        id: "bilt-pd-hotel-credits",
        label: "Bilt Travel hotel credits (2+ night stays)",
        kind: "statement_credit",
        amount: 200,
        cadence: "semi-annual",
        useItOrLoseIt: true,
        utilization: { keys: ["travel"], monthlyNeed: 200 },
        notes: "Face value from issuer-disclosed credit windows; confirm merchant and booking rules in your benefits terms.",
        vendorDetails:
          "Typically requires eligible prepaid hotel charges as defined in Palladium benefits terms.",
      },
      {
        id: "bilt-pd-lounge",
        label: "Lounge access (Priority Pass–style)",
        kind: "non_monetary",
        useItOrLoseIt: false,
        requireOptIn: true,
        vendorDetails:
          "Lounge access is described in your card benefits; not assigned a dollar value in this floor comparison.",
      },
    ],
    utilities: [
      "Rent/mortgage points without fee (when program requirements met)",
      "Palladium fee and benefits per Bilt disclosures",
    ],
    pros: [],
    cons: [],
  },
];

export type PointsProgram = CardDefinition["pointsProgram"];

/** Stable key for ROI toggles (avoid `:` in DOM ids for broad browser compatibility). */
export function benefitKey(cardId: string, benefitId: string): string {
  return `${cardId}__${benefitId}`;
}

export function defaultBenefitIncluded(): Record<string, boolean> {
  const s: Record<string, boolean> = {};
  for (const c of CARDS) {
    for (const b of c.benefits) {
      s[benefitKey(c.id, b.id)] = !b.requireOptIn;
    }
  }
  return s;
}
