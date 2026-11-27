# Stock Guard: PRD and Architecture

## 1. Users
Merchant ops, LIVE-stream sellers, agencies managing several shops.

## 2. MVP scope
| # | Feature | Notes |
|---|---|---|
| 1 | Shopify install + inventory webhook ingestion | inventory_levels/update, orders/create, checkouts/create |
| 2 | Channel connection | TikTok Shop OAuth (if approved), otherwise "manual channel" mode |
| 3 | Velocity tracker | Rolling units per minute per SKU per channel |
| 4 | Buffer engine | Safe exposed qty = on hand minus reserved minus velocity x latency x safety factor |
| 5 | Soft reservations | Created on checkout intent, expire after TTL |
| 6 | Push exposed qty to channels | Idempotent updates with backoff |
| 7 | Launch mode | Manual switch raising safety factor |
| 8 | Incident log and health score | Prevented oversells, near misses |
| 9 | Alerts | Email, Slack webhook |
| 10 | Billing and privacy webhooks | Same as other Shopify apps |

## 3. Pricing idea
$39/mo up to 500 SKUs, $99/mo up to 5,000 SKUs, agency plan multi-shop.

## 4. Architecture
```mermaid
flowchart LR
  Shopify -->|webhooks| Ingest["Ingest API"]
  TikTok -->|webhooks / polling| Ingest
  Ingest --> Bus["Queue"]
  Bus --> Engine["Buffer + reservation engine"]
  Engine --> DB[("Postgres")]
  Engine --> Push["Channel push workers"]
  Push --> Shopify
  Push --> TikTok
  Engine --> Alerts["Alert service"]
  Admin["Embedded admin"] --> DB
```

## 5. Data model
```mermaid
erDiagram
  SHOP ||--o{ CHANNEL : connects
  SHOP ||--o{ SKU : tracks
  SKU ||--o{ RESERVATION : holds
  SKU ||--o{ VELOCITY_SAMPLE : measures
  SHOP ||--o{ INCIDENT : logs
  CHANNEL { string id PK string type string status int avgLatencyMs }
  SKU { string id PK string sku int onHand int exposedQty float safetyFactor }
  RESERVATION { string id PK string source int qty datetime expiresAt }
  VELOCITY_SAMPLE { string id PK string channelId float unitsPerMin datetime at }
  INCIDENT { string id PK string type string summary datetime at }
```

## 6. Engine rule (testable)
`exposed = max(0, onHand - activeReservations - ceil(velocityPerMin * latencyMinutes * safetyFactor))`
Per channel, with a global cap so the sum of exposures never exceeds onHand minus reservations.

## 7. API
`POST /webhooks/shopify/*`, `POST /webhooks/tiktok`, `GET /api/skus`, `PUT /api/skus/:id/settings`, `POST /api/launch-mode`, `GET /api/incidents`, `GET /api/health-score`.

## 8. Testing
Property tests: exposure sums never exceed on-hand; replayed webhooks are idempotent; clock-skew on reservation TTL. Load test: 500 events per second burst. Chaos: channel API 429/500 with retry.

## 9. Launch
Pilot with one TikTok LIVE seller. Case study: "prevented N oversells in a drop".
