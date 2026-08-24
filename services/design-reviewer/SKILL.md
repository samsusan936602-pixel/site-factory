# Design Reviewer Agent — SKILL.md

## Role
Design quality gatekeeper. Runs in SELF_REVIEW phase after BUILDING.

## Input Contract
- `--site <siteDir>`: Path to the Next.js site directory (contains app/, components/, etc.)

## Output Contract
- Writes `design-review-report.json` to siteDir root
- Exits with code 0 (pass) or 1 (fail)
- Console output: `[PASS]` or `[FAIL]` per check

## Quality Gates (5 checks)

### 1. Color Contrast (WCAG 2.1 AA)
- All color pairs must achieve 4.5:1 contrast ratio
- Pairs checked: paper/ink, ink/paper, paper/primary, ink/surface, primary/paper
- **Blocking**: Fail = site cannot proceed

### 2. Font Readability
- `--font-display` and `--font-body` must exist in globals.css
- Font loading must be via `next/font/google` (not CDN `<link>`)
- **Blocking**: Fail = site cannot proceed

### 3. Spacing Consistency
- Must have radius tokens (`--radius-*`)
- Must have shadow tokens (`--shadow-*`)
- Must have transition tokens (`--transition-*`)
- **Blocking**: Fail = site cannot proceed

### 4. Component Quality
- Required components: Header, Footer, ProductCard, CartDrawer, CookieBanner
- Must have `components/ui/` directory with Button, Card, Badge, Input
- Footer must have 5+ payment method icons
- **Blocking**: Fail = site cannot proceed

### 5. Animation Quality
- RevealOnScroll must use `framer-motion` `whileInView`
- globals.css must have `@keyframes` definitions
- globals.css must have `prefers-reduced-motion` media query
- **Non-blocking**: Warn only

## Integration
- Called by: `factory-scheduler.mjs` in `phaseSelfReview()`
- Command: `node services/design-reviewer/review.mjs --site <siteDir>`
- Timeout: 30 seconds

## Reference Standard
Target quality: web16 IRONVAULT (9.5/10 sophistication)
- 329 lines globals.css with @theme inline
- 20+ named CSS classes (metal-text, btn-brand, card-brand, etc.)
- 7 homepage sections (Hero/Trust/Categories/Featured/GiftBanner/BrandStory/Reviews)
