# Factory State Machine — Externalized State for Long-Running Sessions

> **实现参考，非当前完工证明。** 现有代码仍使用下列旧枚举；v11 的建设/验收/集成/上线维度是报告语义及后续迁移目标，不能直接无兼容修改 JSON。当前账本落后于 16 站实况，先读 [FACTORY-HANDOFF-v11.md](../FACTORY-HANDOFF-v11.md) 与 [BUILD-STANDARDS.md](../BUILD-STANDARDS.md)；不要按旧状态自动复建已有站点。

## Problem
Long-running conversations cause:
1. Context window exhaustion → hallucinations
2. State lost between sessions
3. No resumability after crash/restart

## Solution: Externalized State Machine

Every site build has a **state file** that persists to disk. The factory reads state from files, not from conversation memory.

### State File Location
```
D:\site-factory\sites\{siteId}-{slug}\build-state.json
```

### State Transitions
```
PLANNING → DESIGN_GENERATING → DESIGN_READY → PRODUCT_SOURCING → BUILDING → SELF_REVIEW → READY_FOR_DEPLOY
    ↓              ↓                  ↓              ↓              ↓             ↓
  FAILED          FAILED             FAILED         FAILED         FAILED        FAILED
    ↓              ↓                  ↓              ↓              ↓             ↓
  TRIAGE         TRIAGE             TRIAGE         TRIAGE         TRIAGE        TRIAGE
```

### What each phase does
| Phase | Agent | What it does |
|-------|-------|-------------|
| PLANNING | factory-scheduler | Validates backlog entry, assigns port |
| DESIGN_GENERATING | auto-design/engine.mjs | Generates DESIGN_SYSTEM.md, color-tokens.css |
| DESIGN_READY | factory-scheduler | (marker phase) |
| PRODUCT_SOURCING | source-discovery + product-pipeline | Discovers scrapeable sources, scrapes products with 5-gate image validation |
| BUILDING | factory-scheduler | Copies Next.js template, policies, payment icons → npm install → npm run build |
| SELF_REVIEW | reality-probe + state-lint | 5 probes (dependencies, runtime, data, frontend wiring, enum consistency) + 4 lint checks |
| READY_FOR_DEPLOY | factory-scheduler | **Stop.** Site built and self-reviewed. Waiting for human to provide Vercel token + domain, then run `deploy.ps1` |

### State File Schema
```json
{
  "siteId": "SITE-001",
  "category": "health-supplements",
  "currentPhase": "PLANNING",
  "phases": {
    "PLANNING": {
      "status": "completed",
      "startedAt": "2026-07-17T05:00:00Z",
      "completedAt": "2026-07-17T05:01:00Z",
      "outputs": ["backlog.json entry validated"]
    },
    "DESIGN_GENERATING": {
      "status": "completed",
      "startedAt": "2026-07-17T05:01:00Z",
      "completedAt": "2026-07-17T05:01:30Z",
      "outputs": ["DESIGN_SYSTEM.md", "color-tokens.css"]
    },
    "BUILDING": {
      "status": "in_progress",
      "startedAt": "2026-07-17T05:02:00Z",
      "completedAt": null,
      "outputs": [],
      "error": null,
      "retryCount": 0
    }
  },
  "artifacts": {
    "designDir": null,
    "productsDir": null,
    "sourceConfig": null,
    "siteDir": null
  },
  "lastHeartbeat": "2026-07-17T05:02:30Z",
  "port": 3200,
  "domain": null
}
```

### Session Recovery Protocol

When starting a new session:
1. Read `D:\site-factory\factory\factory-state.json` for global state
2. Scan `D:\site-factory\sites\` for all `build-state.json` files
3. Resume from last non-completed phase
4. No conversation memory needed — all state is on disk

### Factory Global State
```json
{
  "lastTrendingDiscovery": "2026-07-17T04:59:24Z",
  "activeSites": ["SITE-001", "SITE-002"],
  "completedSites": [],
  "failedSites": [],
  "triageQueue": [],
  "registry": {
    "portsInUse": [3200, 3201],
    "nextAvailablePort": 3202
  }
}
```

### Rules
1. **NEVER** rely on conversation memory for site state
2. **ALWAYS** read from `build-state.json` before acting
3. **ALWAYS** write state transitions to disk immediately
4. **HEARTBEAT** every 60 seconds — if stale > 5min, site is stuck
5. **MAX_RETRIES** = 3 per phase before TRIAGE
6. **NO AUTO-DEPLOY** — factory stops at READY_FOR_DEPLOY, human provides keys + domain manually
