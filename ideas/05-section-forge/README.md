# Idea 5: Section Forge (screenshot to Shopify section), refined

## Honest finding
This space is **busy**. From search summaries (verify): Section Store (about $15/mo AI pages), PageFly (about $24/mo), GemPages (about $29/mo), Instant (about $39/mo, screenshot/prompt to page), Replo (about $119/mo), plus Shopify's free Sidekick. A generic "screenshot to section" tool will be compared to all of them.

## Where you can still win
Most builders lock output inside their runtime or app-hosted pages. Developers and agencies want **clean code they own**.

## Edge
1. **Native OS 2.0 output only.** A real `.liquid` section with a proper `{% schema %}`, blocks, settings and presets. No runtime script, no lock-in. Uninstalling the app leaves the code working.
2. **Theme-aware generation.** Reads the target theme's CSS variables, fonts and spacing scale and writes code that uses them, so output matches the store instead of looking pasted in.
3. **Quality gate.** Every generated section is linted: accessibility (labels, contrast, heading order), performance (image dimensions, lazy loading), Liquid validity (Theme Check), schema correctness.
4. **Preview before install.** Render in a draft theme and show a diff; install only on confirm.
5. **Agency library.** Save approved sections, share across client stores, version them.
6. **WordPress/Gutenberg export** as a second output target later.

## Legal and ethical guardrail
Do not market it as "copy any brand's site". Reproducing someone else's copy, images or distinctive design can create IP problems for your users. Position it as "turn your mockup or design reference into code". Strip third-party text and images and use placeholders.

## Competitor table (approximate)
| Tool | Price | Weakness |
|---|---|---|
| Section Store | about $15/mo | Library-first, AI is an add-on |
| GemPages / PageFly | about $24-$29/mo | Heavy runtime, proprietary |
| Instant | about $39/mo | Builder-style output |
| Replo | about $119/mo | Expensive, brand-focused |
| Sidekick | free | Basic changes |

## Verdict
Feasible quickly and Gemini vision fits. Moat is thin, so differentiate on code quality, theme awareness and agency workflow. Rank 3rd of 4.

---

# PRD and Architecture

## MVP
| # | Feature |
|---|---|
| 1 | Install, read theme assets (read_themes, write_themes) |
| 2 | Upload image or describe section |
| 3 | Theme token extraction (CSS variables, fonts) |
| 4 | Gemini vision generation with a strict output contract (Liquid + schema JSON + CSS) |
| 5 | Validation pipeline: Liquid syntax, Theme Check rules, a11y and perf lint, schema JSON validation |
| 6 | Draft theme install with preview link |
| 7 | Library and versions |
| 8 | Usage credits and billing |

```mermaid
flowchart LR
  UI --> API
  API --> Tokens["Theme token extractor"]
  API --> LLM["Gemini vision"]
  LLM --> Validate["Validators: Liquid, schema, a11y, perf"]
  Validate -->|fail| LLM
  Validate -->|pass| Draft["Install to draft theme"]
  API --> DB[("Postgres")]
```

```mermaid
sequenceDiagram
  actor U as User
  participant A as App
  participant G as Gemini
  participant S as Shopify
  U->>A: screenshot + notes
  A->>S: read theme tokens
  A->>G: image + tokens + output contract
  G-->>A: liquid, schema, css
  A->>A: validate and auto-repair loop (max 3)
  A->>S: write to duplicate theme
  A-->>U: preview link + diff
```

## Data model
Shop, Generation (input image ref, prompt, status, validation report), SectionVersion (liquid, css, schema, themeId), CreditLedger.

## Pricing idea
$19 (30 generations), $49 (150), $99 agency (500 + shared library). Free: 3 generations with watermark comment in code header.

## Testing
Golden tests: fixed inputs with mocked model output run through the validators; schema JSON must always parse; generated Liquid must pass Theme Check; refuse and report instead of installing invalid output.

---

# Master Prompt

## Global context
```
You are a senior engineer building "SectionForge", a Shopify app that converts a design reference into a native Online Store 2.0 section.

Stack: Shopify app template, Polaris, Prisma + Postgres, Gemini API (vision) via the official SDK, Shopify Theme Check (CLI or library), Vitest.

Rules: Output must be a plain .liquid section with a valid {% schema %} and no external runtime JS. Never write to the live theme; always a duplicate. Validate before install and reject invalid output after at most 3 auto-repair attempts. Never copy third-party text or images from the reference; use placeholders and settings. Store API keys server-side only. Privacy webhooks and billing included.
```
Phase 1: theme token extractor with fixtures. Phase 2: output contract + prompt + mocked-model tests. Phase 3: validators (Liquid, schema, a11y, perf). Phase 4: draft theme install, preview, diff. Phase 5: library, versions, credits, billing. Phase 6: e2e, CI, deploy.

Acceptance: 100% of installed sections pass Theme Check; uninstalling the app leaves sections working; credit ledger is consistent under retries.
