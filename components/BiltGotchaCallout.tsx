"use client";

const linkClass =
  "font-medium text-primary underline decoration-primary/35 underline-offset-2 hover:decoration-primary";

/** Plain-language Bilt 2.0 vs what this calculator does, with official links. */
export function BiltGotchaCallout() {
  return (
    <div className="rounded-lg border border-amber-500/35 bg-amber-500/[0.1] px-4 py-3 dark:border-amber-500/30 dark:bg-amber-950/30">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-900 dark:text-amber-200/95">
        Bilt 2.0 (in plain English)
      </p>
      <ul className="mt-2 list-none space-y-2 text-sm leading-snug text-amber-950/95 dark:text-amber-50/90">
        <li>
          <strong>Real Bilt is more than “points on rent.”</strong> Today it can depend on your
          membership level, a separate balance called <strong>Bilt Cash</strong>, and{" "}
          <strong>which button you use to pay</strong> rent or mortgage (some paths charge a fee,
          some don’t). A simple “points × cents” guess can be way off. Read Bilt&apos;s{" "}
          <a
            href="https://support.biltrewards.com/hc/en-us/articles/42897766682381-Bilt-Card-2-0-Program-Overview"
            target="_blank"
            rel="noreferrer"
            className={linkClass}
          >
            Card 2.0 program overview
          </a>
          .
        </li>
        <li>
          <strong>This website is a toy model, not your bank statement.</strong> We only flip a few
          pretend switches (for example: “did you hit a monthly spend bar?” and a yearly point cap).
          We do <strong>not</strong> know your real tier, your Bilt Cash balance, or which pay button
          you use.{" "}
          <strong>
            If those real-world pieces don’t match our toy switches, ignore the Bilt dollar amounts
            here—they are for rough comparison on this page only, not money you will receive.
          </strong>{" "}
          Check the current fees and earn rules on Bilt&apos;s{" "}
          <a href="https://biltrewards.com/card" target="_blank" rel="noreferrer" className={linkClass}>
            card &amp; pricing page
          </a>
          .
        </li>
        <li>
          <strong>Before you make a real decision (apply, move a payment, count on cash value),</strong>{" "}
          trust Bilt&apos;s own words and the contract that came with your card—not this app. Start
          in Bilt&apos;s{" "}
          <a href="https://support.biltrewards.com/hc/en-us" target="_blank" rel="noreferrer" className={linkClass}>
            Help Center
          </a>
          , then open the PDF or online “cardmember agreement” for the exact card you are
          considering.
        </li>
      </ul>
    </div>
  );
}
