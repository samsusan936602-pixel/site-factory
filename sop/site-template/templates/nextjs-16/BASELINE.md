# Next.js 16 Versioned Baseline

Locked, proven-green technical foundation for new factory sites. Versions are **exact** (no `^`) so builds are reproducible and immune to upstream drift.

## Provenance

Captured from `sites/site-016-cycling-accessories/nextjs/package.json` after its full design upgrade passed every gate (tsc 0, build 211/211, audit-format 153/153, audit-deep 0/0, 110 responsive checks, 26+14 interaction checks, axe 0).

## Pinned versions

| Package | Version | Notes |
|---------|---------|-------|
| next | 16.3.1 | App Router; **no `next lint`** — use `eslint .` |
| react / react-dom | 19.0.0 | Server Components default |
| eslint-config-next | 16.3.1 | Flat config |
| tailwindcss | 4.0.0 | `@tailwindcss/postcss` |
| typescript | 5.5.0 | |
| framer-motion | 11.0.0 | |
| zustand | 5.0.0 | cart / UI state |
| lucide-react | 0.400.0 | icons |
| react-icons | 5.7.0 | exact (was pinned in 016) |

Node `>=20.19.0` required.

## Placeholders

- `{{SITE_SLUG}}` — package name
- `{{PORT}}` — allocated port (from `factory-state.json` → `nextAvailablePort`)

Scheduler replaces both during `phaseBuilding`.

## Why versioned (not overwrite `templates/nextjs/`)

Old template targets Next `^15.0.0` and still ships `"lint": "next lint"`, which **Next 16 removed**. Rather than break in-flight 015-era builds, this adds a parallel versioned template. Migrate scheduler default to `nextjs-16` after one green SITE-017 build.

## Rules for future baselines

1. Never edit a released baseline in place — copy to `nextjs-17/` etc.
2. Record provenance (source site + gate evidence) at the top of this file.
3. Pin exact versions; document any deliberate caret range.
4. Verify a fresh scaffold builds green before marking the baseline current.
