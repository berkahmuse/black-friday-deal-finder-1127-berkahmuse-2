# Deal Beacon — Black Friday 2026 deal finder

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/berkahmuse/black-friday-deal-finder-1127-berkahmuse-2/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/berkahmuse/black-friday-deal-finder-1127-berkahmuse-2/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

**Deal Beacon** is a static Black Friday / Cyber Monday deal finder: 36 real
deals at Amazon, Target, Best Buy and Walmart, each with its product, store,
store link, sale price, usual price, discount and the time its price was
checked — plus an honest verdict on whether it is really a deal
(**NEW LOW**, **STRONG DEAL** or **ROUTINE — CHECK FIRST**), with the evidence
for it.

Every price was found and checked by the maker on **Nov 27, 2026**, reading
the price at the store or in a deals roundup that names the store. The board
is searchable and filterable by category, store and minimum discount, and
sortable by biggest discount, biggest saving, lowest price or new lows first.
One deal (the Dyson V9) is shown at two stores so shoppers can compare.

## Run it

```sh
node serve.ts            # http://localhost:8080
```

No build step, no network: `app/` is plain static files and works offline.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.

## Competition

Entry for [Black Friday deal finder](https://make.fun/bounty/black-friday-deal-finder-01)
(`black-friday-deal-finder-01`) on make.fun. Built for account
@berkahmuse-2. License: MIT.
