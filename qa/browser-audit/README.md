# Browser Audit Harness

Persistent browser QA for factory sites. Migrated off `Temp\opencode\site016-design-audit` — no more hard-coded Chrome paths or fixed URLs.

## Install

```powershell
cd qa\browser-audit
npm install
```

Requires a Playwright Chromium build. Auto-detects newest under `%LOCALAPPDATA%\ms-playwright\chromium-*`. Override with `BROWSER_EXECUTABLE`.

## Usage

All scripts accept env overrides; defaults target SITE-016 on port 3216.

```powershell
# Smoke — fast readiness (routes + console errors)
npm run smoke

# Preview — full-page screenshots desktop + mobile
npm run preview

# Final browser audit — responsive layout, axe a11y, catalog, schema
npm run audit

# Journey — purchase flow with axe checkpoints
npm run journey
```

Target another site:

```powershell
$env:AUDIT_URL = 'http://127.0.0.1:3215'
$env:AUDIT_PRODUCT_ID = 'some-product-slug'
$env:AUDIT_BRAND_FONT = 'Inter'
npm run audit
```

## Env variables

| Var | Default | Purpose |
|-----|---------|---------|
| `AUDIT_URL` | `http://127.0.0.1:3216` | Base URL |
| `AUDIT_EVIDENCE` | `./evidence` | Output dir for JSON + screenshots |
| `AUDIT_COOKIE_KEY` | `apex-cookie-consent` | Consent localStorage key |
| `AUDIT_CART_KEY` | `apex-cart` | Cart localStorage key |
| `AUDIT_BRAND_FONT` | `Syne` | Expected h1 font family |
| `AUDIT_PRODUCT_ID` | `saddle-pack-2-5l` | Sample product slug |
| `AUDIT_DOMAIN` | `chainlinesupply.com` | Domain for mailto/sitemap checks |
| `AUDIT_ROUTES` | `/,/shop,/cart,/checkout` | Smoke route list (csv) |
| `BROWSER_EXECUTABLE` | auto | Chromium path override |

## Exit codes

- `0` — all checks pass
- `1` — one or more check/axe/HTTP failures

## Evidence

Every run writes `evidence/*.json` (structured report) and screenshots. Safe to commit or attach to a handoff; ignore via `.gitignore` if large.
