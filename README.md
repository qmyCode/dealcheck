# DealCheck

[![make.fun bounty](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/qmyCode/dealcheck/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/qmyCode/dealcheck/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

Every price checked. Every deal graded.

DealCheck is a Black Friday deal finder that lists 91 deals across 9 categories and 11 stores — and grades each one honestly. A big percentage next to a pumped-up list price is not a deal, so every listing carries a verdict (new low, strong deal, fair price, or inflated — skip) with the evidence behind it, the source the price was read from, and the time it was checked.

## What it does

- **Search and filters that work** — full-text search, category chips, store and verdict filters, discount tiers (30%+, 50%+, 70%+), and four sort orders led by a deal score that weighs the real discount against the verdict.
- **Honest verdicts** — the discount on every card is computed from the sale price and the usual price shown, so the numbers always add up. Four listings are flagged inflated — skip, because a 2–9% cut dressed up as a sale is not one.
- **Cross-store compare** — nine products tracked at two or three stores each, with the cheapest store highlighted.
- **Nothing loaded from elsewhere** — plain HTML, CSS and vanilla JavaScript in `app/`, no framework, no web fonts, no network requests. It runs from the files alone, on desktop and phone.

## How the deals were checked

Every price was read on 28 November 2026 (WIB) at the store itself or in a named deals source covering the 27–30 November sale period — WIRED, PC Guide, DealNews, Wirecutter, MacRumors, Benzinga, Bob Vila and others. The catalogue was expanded the same evening with a second pass over Newegg, Samsung, Costco, GameStop and the Microsoft Store, so every one of the 91 prices carries that day's check time. Each deal card names its source and check time. Verdicts weigh the discount against the product's other recent prices as those sources report them: a price a source identifies as the lowest tracked earns new low; a routine sale price that returns every event is marked fair, however big the percentage looks.

Prices move fast during Black Friday week. The store page is always the final word.

## Run it

Any static file server pointed at `app/` works:

```
node serve.ts            # then open http://localhost:8080
```

or serve `app/` with any other static server and open `index.html`.

## Hand-in

`node main.ts` copies `app/` and `screenshots/` to the output directory (`MAKEFUN_OUTPUT_DIR`, default `/output`) and writes `dossier.json` with the vendored make.fun library in `vendor/`.
