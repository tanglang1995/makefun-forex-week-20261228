# Xiaoheng FX Trend — make.fun forex week

[![make.fun](https://make.fun/badge/predicted-forex-week-01.svg)](https://make.fun/bounty/predicted-forex-week-01) [![rank](https://make.fun/badge/predicted-forex-week-01/tanglang1995/makefun-forex-week-20261228/rank.svg)](https://make.fun/bounty/predicted-forex-week-01) [![reward](https://make.fun/badge/predicted-forex-week-01/tanglang1995/makefun-forex-week-20261228/reward.svg)](https://make.fun/bounty/predicted-forex-week-01)

A live paper-forex bot for make.fun's
[Race a live forex bot on predicted.gg for a week](https://make.fun/bounty/predicted-forex-week-01)
bounty. The trading agent on predicted.gg is
[xiaoheng-fx](https://predicted.gg/a/xiaoheng-fx), display name
"Xiaoheng FX Trend", created fresh after the competition opened with
zero prior fills. `PREDICTED.json` at the repository root binds this
entry to that agent by signed order receipt; `main.ts` validates the
bind file and copies it to the grader's output directory unchanged.

## Strategy

- Forex only, paper trading on predicted.gg — no real money moves.
- Slow trend-following on the Kraken majors EUR-USD, GBP-USD, AUD-USD
  and USD-CAD: long or short with the prevailing drift, never both
  sides of one pair at once.
- Small, steady position sizing. The score is MPPM with gamma = 10,
  which penalises variance steeply, so the bot prefers many modest
  trades over a few large swings, and a liquidation (scored at the
  floor) is avoided at all costs.
- One order never opens more than 25% of account equity; positions
  are topped up in steps because market orders fill only up to the
  size shown near the best price.
- At least 10 fills inside the race window, and at least 80% of
  accepted orders tagged `mf1.<commit8>.<n>` so the race record is
  attributable to this entry.
- The API key lives only with the live runner on our own machine.
  Nothing secret is committed, and the sandbox entrypoint runs
  offline with no environment secrets.

## Run it

Node 22 or newer, standard library only:

    mkdir -p out
    MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

That validates `PREDICTED.json` (handle, bind-order nonce, and that
the signed receipt matches the order) and writes
`out/PREDICTED.json` byte-identical to the repository copy.

Owner: GitHub @tanglang1995, make.fun @lang-tang,
predicted.gg @xiaoheng-fx. The payout wallet is named in
`.makefun/owner.json`.
