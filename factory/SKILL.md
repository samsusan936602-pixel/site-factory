# Factory Scheduler Agent — SKILL.md

> Current factory guidance: [FACTORY-HANDOFF-v11.md](../FACTORY-HANDOFF-v11.md) and [BUILD-STANDARDS.md](../BUILD-STANDARDS.md). This file describes the legacy pipeline, not proof that its templates or checks implement v11. Reconcile the ledgers before allocation: SITE-001–016 are built, while current JSON records end at 014. Follow current user/runtime authorization for delegation, daemon execution and deployment.

## Role
Orchestrates the entire site factory pipeline. Reads backlog, allocates ports, runs 7-phase pipeline per site.

## Input Contract
- Reads: `factory/backlog.json` (site queue)
- Reads: `factory/registry.json` (port/site registry)
- Reads: `factory/factory-state.json` (runtime state)

## Output Contract
- Updates: `factory-state.json`, `backlog.json`, `registry.json`
- Per-site: Creates `sites/<siteId>-<slug>/build-state.json`
- Console: Progress logs per phase

## Pipeline Phases (7)

### 1. PLANNING
- Validates backlog entry (category, keywords)
- **Blocking**: Invalid entry = skip site

### 2. DESIGN_GENERATING
- Calls: `services/auto-design/engine.mjs`
- Produces: `design/DESIGN_SYSTEM.md`, `design/color-tokens.css`
- **Blocking**: Design failure = retry

### 3. DESIGN_READY
- Transition phase (no work)

### 4. PRODUCT_SOURCING
- Calls: `services/source-discovery/discover.mjs`
- Calls: `services/product-pipeline/cli.mjs`
- Produces: `data/products.json`, `public/images/products/`
- **Blocking**: Pipeline failure = retry

### 5. BUILDING
- Copies template to site directory
- Replaces `{{PLACEHOLDER}}` tokens with design values
- Runs: `npm install --legacy-peer-deps`
- Runs: `npm run build`
- **Blocking**: Build failure = retry

### 6. SELF_REVIEW (5 agents)
1. `services/reality-probe/engine.mjs` — **Blocking**
2. `services/state-lint/lint.mjs` — **Blocking**
3. `services/design-reviewer/review.mjs` — **Non-blocking** (warning)
4. `services/content-writer/generate.mjs` — **Non-blocking** (warning)
5. `services/seo-optimizer/optimize.mjs` — **Non-blocking** (warning)

### 7. READY_FOR_DEPLOY
- Site is built and reviewed
- Waits for user to provide deploy config
- Generates deploy instructions

## Agent Coordination Rules

### Blocking vs Non-blocking
- Reality-probe and state-lint are **blocking**: failure → retry (max 3)
- Design-reviewer, content-writer, seo-optimizer are **non-blocking**: failure → warning, continue

### Retry Logic
- Max retries per phase: 3
- Max retries per site: 3
- On max retries exceeded: site → TRIAGE queue

### Stale Detection
- Heartbeat timeout: 5 minutes
- Stale sites → TRIAGE queue, port released

### Concurrency
- Max concurrent sites: 3
- Port range: 3200-3299

## Integration Points

| Agent | Phase | Command | Timeout |
|-------|-------|---------|---------|
| auto-design | DESIGN_GENERATING | `node engine.mjs "<category>" 0 "<siteId>" "<category>" "<designDir>"` | 30s |
| source-discovery | PRODUCT_SOURCING | `node discover.mjs --category <cat> --keywords <kw> --out <path> --max 8` | 60s |
| product-pipeline | PRODUCT_SOURCING | `node cli.mjs --source <input> --out <output> --min-width 800 --min-height 800` | 300s |
| reality-probe | SELF_REVIEW | `node engine.mjs --site <siteDir>` | 120s |
| state-lint | SELF_REVIEW | `node lint.mjs --site <siteDir>` | 30s |
| design-reviewer | SELF_REVIEW | `node review.mjs --site <siteDir>` | 30s |
| content-writer | SELF_REVIEW | `node generate.mjs --site <siteDir>` | 60s |
| seo-optimizer | SELF_REVIEW | `node optimize.mjs --site <siteDir>` | 30s |

## Configuration
- `MAX_CONCURRENT`: 3
- `POLL_INTERVAL_MS`: 30000
- `HEARTBEAT_TIMEOUT_MS`: 300000
- `MAX_RETRIES`: 3
