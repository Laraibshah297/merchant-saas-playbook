# Idea 3: Stock Guard (working name: StockShield)

## One-line pitch
Protects sellers who sell on Shopify and TikTok Shop (later Amazon, WooCommerce) from overselling during traffic spikes, by reserving stock early and tuning per-channel buffers automatically.

## Market snapshot
- TikTok Shop penalizes late shipments, cancellations and out-of-stock rates. Viral spikes and LIVE streams are exactly when sync lag hurts most.
- The official TikTok app is widely criticized for sync lag in volume bursts. Third-party connectors exist.

## Competitors (approximate, verify)

| Competitor | Price | Strength | Weakness |
|---|---|---|---|
| Official TikTok for Shopify | free | Native pixels, ads, shopping tags | Slow sync in bursts, thin support |
| CedCommerce TikTok Shop | free, about $19, about $49-$89+ | Multi-warehouse mapping, ratings around 4.8 | Variant mapping friction, higher tiers add up |
| SPL / SlashCart and similar | varies | Multi-shop sync | Smaller footprint |
| Feedonomics, multichannel ERPs | enterprise | Central control | Cost and complexity |

## The gap
Connectors treat inventory as a **sync problem** (make numbers match faster). Nobody frames it as a **risk problem**: how many units can I safely expose per channel right now, given current velocity?

## Your edge
1. **Velocity-aware buffer.** Per SKU and channel, compute safe exposed quantity from recent sales rate and sync latency. Buffer rises automatically when a SKU is heating up.
2. **Checkout-intent reservation.** Use cart and checkout creation events to hold units softly across channels for a short window.
3. **Shop health guard.** Track oversell near-misses and cancellation risk so merchants see a "health risk" number before the platform penalizes them.
4. **Spike playbook.** One-click "Launch mode" for LIVE streams and drops: raises buffers, pauses low-stock listings, alerts on Slack/email.
5. **Plain-language incident log.** Explains each prevented oversell.

## Biggest risk (be honest)
**API access.** TikTok Shop Partner API access requires partner approval and has seller authorization flows; timelines are uncertain. Amazon SP-API is also gated. Before building, confirm you can get a developer account and the inventory scopes. A fallback is to build the guard around Shopify inventory levels plus the existing connector's mapping, and push buffer adjustments through the connector or Shopify location settings. Treat this idea as **medium feasibility until API access is confirmed**.

## Verdict
Strong pain, but only build after API access is verified. Spend week 1 on access, not code.
