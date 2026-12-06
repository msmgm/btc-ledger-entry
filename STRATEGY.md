# MA192-C3 Trading Strategy

## Overview
The MA192-C3 trading bot operates deterministically across three target assets (ETH, SOL, RAY) using strict BigInt integer arithmetic without floating-point operations.

## Core Rules

### 1. Pending-Order Tracking
- When a buy or sell action is decided at time $t$, a pending order is registered for the asset.
- On subsequent ticks, orders are resolved at $t + 900000$ ms (15 minutes). If the tick matches, the order fills at open (updating holding status and marking execution as traded); otherwise, it expires as rejected.

### 2. Entry Rule (C3)
- When not holding an asset and sufficient price history exists ($\ge 192$ closes), a buy order (20% allocation) is triggered if the last three consecutive candle closes each satisfy $192n \times \text{close} > \text{sum of last } 192 \text{ closes}$.

### 3. Exit Rule
- When holding an asset and $\ge 192$ closes are recorded, a sell order (100% allocation) is triggered if the current close satisfies $192n \times \text{close} < \text{sum of last } 192 \text{ closes}$.

### 4. Insurance Rule
- If all assets are unheld after step index 240, no trades have successfully filled yet, every asset has at least 33 closes, and the candidate asset has the strongest 32-candle return (evaluated via cross-multiplication of price ratios with deterministic tie-breaking), a fallback buy order (20%) is issued.
