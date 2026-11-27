# Master Prompt: Stock Guard

## Global context (paste first)
```
You are a senior backend-leaning full-stack engineer building a Shopify app called "StockShield".
Goal: prevent overselling across Shopify and marketplace channels by computing a velocity-aware safe exposed quantity per SKU per channel and pushing it with idempotent updates.

Stack: Shopify app template (Node, React Router/Remix, Polaris), Prisma + PostgreSQL, a queue (BullMQ with Redis, or a managed queue; ask me which), Vitest, fast-check for property tests.

Hard rules:
- Channel API access is NOT assumed. Build a ChannelAdapter interface and ship a ManualChannel adapter plus a MockChannel for tests first. Real TikTok/Amazon adapters come only after I confirm API credentials.
- All webhook handlers are idempotent (dedupe by event id) and verify signatures.
- No float inventory math; integers only.
- Never expose more than onHand minus reservations summed across channels.
- Mandatory Shopify privacy webhooks and billing included.
- Tests ship with code.
```

## Phase 0: Feasibility spike (do not skip)
```
Write docs/FEASIBILITY.md: list the exact API scopes needed for TikTok Shop and Amazon inventory updates, the approval process, and a fallback design if access is delayed. Output only the document and a risk table.
```

## Phase 1: Engine
```
Implement src/engine/exposure.ts: computeExposure(sku, channels, reservations, velocity, safetyFactor). Add property tests proving the sum of channel exposures never exceeds available stock, results are monotonic in velocity, and replays are stable.
```

## Phase 2: Ingest and queue
```
Shopify webhooks (inventory_levels/update, orders/create, checkouts/create, app/uninstalled, privacy topics) into a queue with dedupe. Worker recomputes exposure and enqueues channel pushes with exponential backoff and a dead-letter log.
```

## Phase 3: Adapters
```
Define ChannelAdapter {getInventory, setInventory, verifyWebhook}. Implement ManualChannel and MockChannel (with configurable latency and failure injection). Real adapters later.
```

## Phase 4: Admin UI (Polaris)
```
SKU table with exposed vs on-hand, per-SKU safety factor, Launch mode toggle with confirmation, Incident log in plain language, Health score card, Alert settings (email, Slack webhook).
```

## Phase 5: Billing, hardening, tests, deploy
```
Shopify Billing plans by SKU count, rate limits, structured logs, e2e with Playwright on a dev store, load test script for 500 events/sec, CI, README/SETUP/ARCHITECTURE, deploy and smoke test.
```

## Acceptance criteria
Property tests pass; burst test shows zero over-exposure; replayed webhooks change nothing; Launch mode reversible; real channel adapters merged only after credentials are verified.
