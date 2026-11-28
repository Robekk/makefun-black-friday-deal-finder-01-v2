# Deal Audit — Black Friday deals, checked and graded honestly

[![Bounty](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/Robekk/makefun-black-friday-deal-finder-01-v2/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/Robekk/makefun-black-friday-deal-finder-01-v2/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

An entry for the make.fun bounty [Build the best real Black Friday deal finder](https://make.fun/bounty/black-friday-deal-finder-01).

**Deal Audit** is a static deal finder holding 29 Black Friday 2026 deals, every one found and price-checked on **Saturday 28 November 2026** at the store named or in the deals source named on its card. Each deal carries an honest verdict earned from the evidence — RECORD LOW, STRONG DEAL, REPEAT LOW, ROUTINE SALE, or CHECK THE MATH — and four popular products are compared across stores side by side. Search, category chips, and filters by store, discount and verdict all work, with sorting by verdict, discount, saving or price.

## Layout

- `main.ts` — the hand-in program: copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the kit's `buildDossier`.
- `app/index.html` — the page: masthead, cross-store comparisons, finder, verdict legend.
- `app/deals-data.js` — the deals and comparisons, each with its source and check day.
- `app/verdicts.js` — the verdict scale and the sort orders.
- `app/format.js` — money and discount formatting.
- `app/finder.js` — rendering, search, filters and sorting.
- `app/style.css` — the auditor's-ledger design.
- `screenshots/` — renders of the site itself: desktop, a filtered view, the comparisons, and a phone view.
- `serve.ts` — a tiny local server for previewing `app/` (`node serve.ts --port 8911`).

## Run it locally

```sh
node serve.ts --port 8911
# open http://localhost:8911
```

No build step, no network requests: the site runs entirely from its own files.
