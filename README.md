# SweepQuote • Free house cleaning estimate tools

[Check what a flat-rate cleaning job pays per person-hour](https://sweepquote-calculator.pages.dev/cleaning-hourly-rate?utm_source=github). Free to embed. A $180 job with $20 of expenses and five person-hours leaves $32 per person-hour before payroll and overhead.

[Calculate a house cleaning quote](https://sweepquote-calculator.pages.dev/?utm_source=github) · [Price a move-out](https://sweepquote-calculator.pages.dev/move-out?utm_source=github) · [Print a blank estimate](https://sweepquote-calculator.pages.dev/cleaning-estimate-template?utm_source=github)

<!-- weekly -->
## A move-out with a fixed handover time

Confirm when the keys are due. Two cleaners can split the work. Charge once for appliance interiors outside those hours.

2 cleaner(s) × 4 hours × $35 + $45 extras = **$325 before tax**.

[Try this example](https://sweepquote-calculator.pages.dev/?utm_source=github_weekly&utm_campaign=handover&example=handover#estimate) · [Check earnings per person-hour](https://sweepquote-calculator.pages.dev/cleaning-hourly-rate?utm_source=github_weekly&utm_campaign=handover) · [Review a paid job](https://sweepquote-calculator.pages.dev/?utm_source=github_weekly&utm_campaign=handover#review-job)
<!-- /weekly -->

## Take a quote form to your next walkthrough

[Download the free offline form](https://github.com/dieub/sweepquote-calculator/releases/latest/download/SweepQuote-Free-Form.html). Save the HTML file and open it in Chrome. Fill in the work, exclusions and total, then print or save a PDF. The form leaves the arithmetic to you and keeps your entries in the open tab. Save the PDF before closing it.

## How much time should you bill?

Add up each cleaner’s time when quoting per person. At an example rate of $35 per cleaner per hour, two people on site for 2½ hours contribute five billable hours.

| Item | Calculation | Amount |
|---|---|---:|
| Labor | 2 × 2.5 × $35 | $175 |
| Oven interior, outside the hourly work | Flat charge | $10 |
| Estimate before tax | | **$185** |

For a team rate that already includes both people, use 2½ hours instead. Agree on extras before work starts.

## Want the calculator and customer PDF together?

[SweepQuote for desktop Chrome](https://sweepquote.gumroad.com/l/sweepquote?utm_source=github_readme&utm_medium=referral) calculates crew labor and extras in the same form, remembers your rate locally and leaves it off the customer PDF. The offline edition costs $29 once.

## Source and checks

The free site is in `public/`. The calculators use USD. Run `node check-advice.mjs` for offline recommendation tests and `node test.mjs --live` to check the calculator examples and published product. Weekly examples use reviewed content from `public/lessons.json`.

## ZIP lookup

December 2026 US postal names adapted from [GeoNames](https://download.geonames.org/export/zip/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Ambiguous places excluded. Every rate records the Care.com table linked in the calculator. Run node postal-test.mjs after refreshing provider starting rates.
