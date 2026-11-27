# Idea 4: Theme Health (working name: ThemeLedger), refined

## Honest finding
The plain "leftover code cleaner" is **already crowded and cheap**. From search summaries (verify): ThemeSweep (free, about $10-$40/mo), App Bloat Clear (about $5/mo), Residue (about $49/year), CleanTheme (report only). A standalone cleaner at $19/mo will struggle. So do not build the same thing.

## Where the opening still is
Existing tools find **dead code**. None clearly answer the merchant's real question: **"Which of my apps is costing me money, and is it worth it?"**

## Refined product: App ROI and Speed Ledger
1. **Per-app speed cost.** Measure each installed app's script weight and blocking time (via PageSpeed Insights API and script attribution), not just detect residue.
2. **Revenue-per-app view.** Join app cost (monthly fee) with attributed impact where measurable (reviews, upsell, popups) so merchants see cost vs value.
3. **Regression watch.** Alert when a newly installed app or theme edit drops mobile performance past a threshold.
4. **Safe cleanup.** Work on a duplicate theme, produce a diff, one-click apply and rollback (matches the safe-by-default pattern users expect).
5. **Agency mode.** White-label PDF reports and multi-store dashboards. Agencies are the real buyers.

## Competitor table (approximate)
| Tool | Price | Gap |
|---|---|---|
| ThemeSweep | free, about $10-$40/mo | Residue only |
| App Bloat Clear | about $5/mo | Residue only, instructions or ZIP |
| Residue | about $49/yr | Residue only |
| Manual audits / agencies | about $199 to $5,000+ one-time | Slow, expensive |

## Recommended go-to-market
Use it as a **productized service plus lead magnet** first: free external speed scan, then sell a $149-$299 cleanup. Convert repeat clients into the monitoring subscription. Fastest first cash of the four, but weakest standalone SaaS moat.

## Risks
Shopify theme API access and the app-store review for theme-modifying apps; accurate per-app attribution is hard (be honest in the UI about confidence levels); PageSpeed API quotas.

## Verdict
Good for first $1,000 via service. As a pure app, only build the ROI + regression + agency angle.

---

# PRD and Architecture

## MVP
| # | Feature |
|---|---|
| 1 | Install, read themes via Admin API (read_themes) |
| 2 | Residue scanner (known app signature library + heuristics, confidence levels) |
| 3 | PageSpeed runs (mobile) before and after, stored history |
| 4 | Script attribution per app domain |
| 5 | Duplicate-theme cleanup preview with diff and rollback |
| 6 | App cost ledger (merchant enters or imports monthly fees) |
| 7 | Regression alerts |
| 8 | Agency PDF report |
| 9 | Billing and privacy webhooks |

```mermaid
flowchart LR
  Admin["Embedded admin"] --> API
  API --> Scanner["Theme scanner"]
  API --> PSI["PageSpeed Insights API"]
  Scanner --> Shopify["Admin API: themes and assets"]
  API --> DB[("Postgres")]
  API --> Report["PDF report generator"]
  Cron["Scheduled jobs"] --> PSI
  Cron --> Alerts
```

```mermaid
erDiagram
  SHOP ||--o{ SCAN : runs
  SCAN ||--o{ FINDING : yields
  SHOP ||--o{ APP_COST : tracks
  SHOP ||--o{ SPEED_SAMPLE : measures
  FINDING { string id PK string appGuess string file int line string confidence string status }
  APP_COST { string id PK string appName decimal monthlyFee }
  SPEED_SAMPLE { string id PK int lcp int tbt int score datetime at }
```

## Pricing idea
Free scan, $19/mo monitoring, $79/mo agency (10 stores), one-time $149 cleanup service.

## Testing
Signature-library unit tests with fixture themes (Dawn, Impulse-like), false-positive tests (never flag first-party code), rollback tests, report snapshot tests.

---

# Master Prompt

## Global context
```
You are a senior engineer building "ThemeLedger", a Shopify app that measures the speed and cost impact of installed apps, finds leftover code from uninstalled apps with confidence levels, and applies cleanup only on a duplicate theme with a diff and rollback.

Stack: Shopify app template, Polaris, Prisma + Postgres, Google PageSpeed Insights API, Vitest, a PDF library (ask first).

Rules: Never edit the live theme directly. Every finding carries a confidence level and evidence (file, line, matched signature). Never delete anything that matches first-party theme code. Ship fixtures and false-positive tests. Privacy webhooks and billing included.
```
Phase 1: signature library + scanner with fixtures and tests. Phase 2: PageSpeed runner with history and quota handling. Phase 3: duplicate-theme cleanup with diff, apply, rollback. Phase 4: app cost ledger and ROI view. Phase 5: regression alerts and agency PDF. Phase 6: billing, e2e, CI, deploy.

Acceptance: zero false positives on first-party fixtures; rollback restores byte-identical files; reports render the same data as the UI.
