# Master Prompt: Return Profit Resolver (paste into your coding agent)

Use the phases in order. Finish and verify each phase before starting the next.

## Global context (paste first)
```
You are a senior full-stack engineer building a production Shopify app called "MarginBack".
Product: a returns portal that computes the real cost of each return option and offers the shopper the option that is cheapest for the merchant while still acceptable to the shopper, then proves savings in a dashboard.

Stack: current official Shopify app template (Node, React Router / Remix, Polaris, App Bridge), Prisma + PostgreSQL, Shopify Admin GraphQL API, Theme App Proxy for the shopper portal, Shopify Billing API, Vitest for unit tests, Playwright for e2e.

Hard rules:
- Never fabricate data. No hardcoded demo numbers in production paths.
- Verify HMAC on every webhook and App Proxy request.
- Implement the three mandatory privacy webhooks (customers/data_request, customers/redact, shop/redact).
- All money math uses integer minor units or a decimal library, never floats.
- Every refund or credit action is idempotent (idempotency key per return request) and writes an AuditEvent.
- Default approval mode is "suggest only". Auto-execute is opt-in.
- Write tests with the code. Keep functions small and typed.
- Ask me before adding any dependency not listed above.
```

## Phase 0: Scaffold
```
Scaffold the Shopify app with the official CLI template. Add Prisma with the schema from docs (Shop, Settings, ReturnRequest, ReturnItem, ResolutionOffer, AuditEvent). Add env validation, a typed logger that redacts emails, and a /healthz route. Output: app boots, migrations run, one passing test.
```

## Phase 1: Profit engine (pure functions first)
```
Create src/engine/profit.ts with pure, fully typed functions:
- computeOptionCosts(input): returns merchant net cost for each option: refund_with_label, keep_item_partial, exchange_with_bonus, store_credit.
  Inputs: item price, COGS (from inventory item cost, else margin percent fallback), estimated label cost, handling cost, resale probability, payment fee already lost, bonus credit percent.
- rankOffers(costs, guardrails, customerRisk): returns at most 3 offers sorted by lowest merchant cost, excluding any that break guardrails (max keep-item value, flagged customers never get keep-item).
Write table-driven Vitest tests with at least 25 cases including zero COGS, bundles, free shipping, and negative-margin items. No UI yet.
```

## Phase 2: Shopify integration
```
Implement: OAuth install, session tokens, GraphQL helpers with retry and cost-aware throttling. Read order, line items, inventory item unitCost. Implement actions: refundCreate (partial and full), gift card or store credit issue, draft order for exchange. Wrap each in an idempotent service that writes AuditEvent. Add webhook handlers (orders/updated, refunds/create, app/uninstalled, the three privacy topics) with HMAC verification and tests using recorded fixtures.
```

## Phase 3: Shopper portal (App Proxy)
```
Build the portal at the app proxy path. Steps: lookup (order number + email, rate limited), select items and reason, see 2-3 offers with plain-language explanations, confirm. Must be fast (under 1.5 s TTFB), mobile first, accessible (keyboard, labels, contrast), and inherit the merchant's brand color and logo from Settings. Never show the merchant's cost to the shopper.
```

## Phase 4: Merchant admin
```
Using Polaris: Dashboard (savings ledger: saved vs baseline, returns count, keep-item rate, chart), Returns list with filters and detail view with audit timeline, Settings (return window, handling cost, label estimate, guardrails, approval mode, branding). Empty states and loading skeletons everywhere. The savings card must explain how baseline is calculated.
```

## Phase 5: Billing, compliance, hardening
```
Add Shopify Billing API plans (Free to 10 returns, then flat tiers) with usage gating and upgrade prompts. Add rate limiting, input validation (zod), CSP headers, structured logging, error boundaries. Write the privacy policy and data-retention job (purge PII after N days).
```

## Phase 6: Tests and release
```
Add Playwright e2e for the portal happy path and the declined-eligibility path against a dev store. Add CI (lint, typecheck, unit, e2e). Produce README, SETUP, ARCHITECTURE and a Shopify App Store listing draft. Deploy backend to Vercel or a Node host, set env vars, and run a smoke test.
```

## Acceptance criteria
- Profit engine has 25+ passing tests and no float money math.
- Duplicate requests never create duplicate refunds.
- Portal works on a real dev store end to end.
- Savings ledger numbers reconcile with Shopify refund data.
- All three privacy webhooks respond correctly.
