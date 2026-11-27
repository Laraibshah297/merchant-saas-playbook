# Return Profit Resolver: PRD and Architecture

## 1. Users
- **Merchant (store owner / ops manager):** sets rules, reviews savings, approves actions.
- **Shopper:** starts a return from a branded portal, picks a resolution.
- **Support agent:** reviews flagged returns.

## 2. MVP scope (weeks 1-4)
| # | Feature | Notes |
|---|---|---|
| 1 | Shopify install and OAuth | Embedded admin app, session tokens |
| 2 | Return portal (App Proxy page) | Order lookup by order number + email |
| 3 | Eligibility engine | Return window, final-sale tags, item conditions |
| 4 | Profit calculator | COGS from Shopify inventory item cost, label estimate, handling cost setting |
| 5 | Resolution ladder | Keep item with partial refund, exchange with bonus credit, store credit, refund with label |
| 6 | Merchant approval modes | Suggest only, auto-approve under a threshold |
| 7 | Actions via Admin GraphQL | refundCreate, store credit / gift card, draft order for exchange |
| 8 | Savings ledger dashboard | Monthly saved vs baseline |
| 9 | Billing | Shopify Billing API, flat plans |
| 10 | Mandatory compliance webhooks | customers/data_request, customers/redact, shop/redact |

## 3. v2 ideas
Abuse scoring, WooCommerce port, label purchase via carrier API, restock-or-dispose routing, return reason analytics, Klaviyo events.

## 4. Pricing (suggested, validate with real merchants)
Free up to 10 returns per month, $29/mo up to 150, $79/mo up to 600, then custom. No per-return fees.

## 5. Architecture
```mermaid
flowchart LR
  Shopper --> Portal["App Proxy portal (React)"]
  Portal --> API["App backend (Node, React Router/Remix)"]
  Merchant --> Admin["Embedded admin (Polaris)"]
  Admin --> API
  API --> DB[("Postgres via Prisma")]
  API --> Shopify["Shopify Admin GraphQL"]
  Shopify -->|webhooks| API
  API --> Queue["Job queue for refunds and retries"]
```

## 6. Data model
```mermaid
erDiagram
  SHOP ||--o{ RETURN_REQUEST : has
  SHOP ||--|| SETTINGS : configures
  RETURN_REQUEST ||--o{ RETURN_ITEM : contains
  RETURN_REQUEST ||--o{ RESOLUTION_OFFER : offered
  RETURN_REQUEST ||--o{ AUDIT_EVENT : logs
  SHOP { string id PK string domain string plan }
  SETTINGS { int returnWindowDays decimal handlingCost decimal maxKeepItemValue string approvalMode }
  RETURN_REQUEST { string id PK string orderId string customerEmail string status decimal netCostChosen decimal baselineCost }
  RETURN_ITEM { string id PK string lineItemId int qty string reason decimal cogs }
  RESOLUTION_OFFER { string id PK string type decimal merchantCost decimal customerValue boolean chosen }
  AUDIT_EVENT { string id PK string type json payload datetime at }
```

## 7. Core flow
```mermaid
sequenceDiagram
  actor S as Shopper
  participant P as Portal
  participant B as Backend
  participant X as Shopify
  S->>P: order number + email
  P->>B: lookup
  B->>X: fetch order and items
  B->>B: eligibility + profit math + rank offers
  B-->>P: 2-3 resolution options
  S->>P: choose option
  B->>B: approval mode check
  B->>X: refundCreate / credit / draft order
  B->>B: write audit event and savings entry
```

## 8. API (internal)
- `POST /proxy/lookup` order lookup
- `POST /proxy/offers` compute offers for selected items
- `POST /proxy/choose` commit a resolution
- `GET /api/returns`, `GET /api/returns/:id`, `POST /api/returns/:id/approve`
- `GET/PUT /api/settings`
- `GET /api/savings?range=30d`
- Webhooks: `orders/updated`, `refunds/create`, `app/uninstalled`, three GDPR topics

## 9. Testing
- Unit: profit calculator (table-driven, edge cases: zero COGS, free shipping, bundles), eligibility, offer ranking.
- Integration: Shopify GraphQL mocked; idempotent refund (same request twice creates one refund).
- E2E: portal flow with Playwright against a development store.
- Security: HMAC verification on proxy and webhooks, rate limit portal lookups, no PII in logs.

## 10. Launch checklist
Development store demo, 3 beta merchants, "Built for Shopify" requirements review, listing copy built around the savings number, screenshots of the ledger.
