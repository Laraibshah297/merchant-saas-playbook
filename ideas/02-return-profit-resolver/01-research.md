# Idea 2: Return Profit Resolver (working name: MarginBack)

## One-line pitch
A returns portal for Shopify (and later WooCommerce) that does the profit math *before* offering a label: it works out what a return really costs you and offers the customer the cheapest outcome that still keeps them happy (keep the item, partial refund, exchange, bonus store credit).

## Market snapshot
- Return rates in ecommerce commonly sit around 15-20%, higher in apparel. Return shipping, handling and restocking can eat most of the margin on low-priced items.
- Merchants already pay for returns software, so the budget exists. You are not creating a new category.

## Competitors (prices approximate, from web search summaries; verify on each app listing before you rely on them)

| Competitor | Typical price | Strength | Weakness you can attack |
|---|---|---|---|
| Loop Returns | about $155/mo and up (Essential), about $340/mo (Advanced) | Deep exchange flows, Plus-grade | Expensive, apparel-centric, overkill for small stores |
| AfterShip Returns | free tier, about $19/mo and about $119/mo | Cheap entry, carrier network | Useful automation and API gated at higher tiers |
| Rich Returns | economical tiers | Simple portal | Limited logic for scale, API access gated |
| ReturnGO and similar | mid-range | Rules, keep-item triggers | Rules are static thresholds (for example "under $15"), not true per-order profit |

## The gap
Existing apps support "keep item" and "bonus credit", but through **static rules** the merchant must guess. Nobody makes it a **profit decision per order** and then proves the savings in dollars.

## Your edge (the features that make this not a clone)
1. **Per-return profit calculator.** Inputs: item cost (COGS), shipping label cost estimate, handling cost, resale probability, payment fee already lost. Output: net cost of each option (refund + label, keep item, exchange, credit).
2. **Resolution ladder.** The portal shows the customer 2-3 options ranked by what is cheapest for the merchant but acceptable for the customer. The merchant sets guardrails (max keep-item value, customers with prior abuse excluded).
3. **Savings ledger.** A dashboard card that says "This month you saved $X versus issuing labels for every return". This is your retention weapon: the app visibly pays for itself.
4. **Abuse and fraud signals.** Flag serial returners, wardrobing patterns, mismatched reasons. Keep-item offers are automatically withheld from flagged customers.
5. **Flat, small pricing.** Undercut Loop on price and avoid usage-based surprises.
6. **WooCommerce version later**, which most competitors skip.

## Risks (read these honestly)
- The big players can copy a calculator. Your moat is execution speed, price, and the savings ledger UX.
- You need merchants to enter COGS. Shopify stores your cost-per-item field, so read it from there and fall back to a margin percentage.
- Refund and store-credit actions touch money. Needs careful idempotency, audit logs and merchant confirmation modes (suggest-only first, auto-execute later).
- Customer-facing portal must be fast and branded or merchants will not adopt it.

## Verdict
Best of the four. Clear ROI, recurring revenue, low churn once savings are visible. Build this first.
