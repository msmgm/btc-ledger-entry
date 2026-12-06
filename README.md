# make.fun Competition Entry: BTC Ledger

[![Bounty Badge](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4?utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)
[![Rank Badge](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/msmgm/btc-ledger-entry/rank.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)
[![Reward Badge](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/msmgm/btc-ledger-entry/reward.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4?utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)

## Overview
A deterministic Node 22 trading bot for the BTC Ledger bounty. It starts with 1 BTC of paper money and trades ETH, SOL and RAY against BTC on 15-minute candles, scoring on final BTC times one minus the worst drawdown. Strategy "MA192-C3": wait for a 48-hour trend to form, enter 20% when three closes in a row sit above the 192-close mean, exit fully when a close drops below it, with a late insurance buy so the entry always clears the one-trade bar. Practice-window score 1.0305 (final 1.0433 BTC, worst drawdown 1.22%, 7 trades).

## How to Run
```bash
node main.ts < candles.ndjson
```

The bot reads one JSON candle line per line on stdin (`{"asset":"ETH","t":<ms>,"open":"...","high":"...","low":"...","close":"...","volume":"0"}`, prices in pBTC) and writes exactly one decision line per line on stdout (`{"action":"hold"}` or `{"action":"buy","pct":20}` or `{"action":"sell","pct":100}`), then exits at EOF. No dependencies, no network, no files read.

## Documentation
- [STRATEGY.md](STRATEGY.md)
- [LICENSE](LICENSE)

Built for make.fun — https://make.fun/r/535qbat7
