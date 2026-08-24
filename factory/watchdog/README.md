# Factory Watchdog — 工厂看门狗

> Agent 7 of the Site Factory multi-agent system.
> Monitors factory state files for drift, staleness, and inconsistency.
> Auto-repairs fixable issues, alerts on unfixable ones.

---

## Quick Start

```powershell
# Dry-run mode (default — report only, no changes)
node D:\site-factory\factory\watchdog\watchdog.mjs

# One-shot status report
node D:\site-factory\factory\watchdog\watchdog.mjs --status

# Fix mode (auto-repair + report)
node D:\site-factory\factory\watchdog\watchdog.mjs --fix

# Daemon mode (continuous polling)
node D:\site-factory\factory\watchdog\watchdog.mjs --fix --daemon

# Register as PM2 process (auto-restart on crash)
.\factory\watchdog\register-watchdog.ps1 -Mode pm2 -WatchdogMode fix

# Register as Windows Scheduled Task (auto-start on logon)
.\factory\watchdog\register-watchdog.ps1 -Mode task-scheduler -WatchdogMode dryrun
```

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                FACTORY WATCHDOG DAEMON                   │
│                                                          │
│  ┌──────────────┐   ┌──────────────┐   ┌─────────────┐ │
│  │ File Watcher  │   │ Polling Loop │   │ Health HTTP │ │
│  │ (Chokidar)    │   │ (every 60s)  │   │ /healthz    │ │
│  └──────┬───────┘   └──────┬───────┘   └─────────────┘ │
│         │                  │                            │
│         ▼                  ▼                            │
│  ┌─────────────────────────────────┐                    │
│  │      Health Check Engine         │                    │
│  │  1. State consistency             │                    │
│  │  2. Heartbeat freshness           │                    │
│  │  3. Cross-file drift detection    │                    │
│  │  4. Orphan site detection         │                    │
│  │  5. Stale backlog detection       │                    │
│  │  6. Scheduler liveness            │                    │
│  │  7. Disk space                    │                    │
│  │  8. Port conflict                 │                    │
│  │  9. node_modules integrity        │                    │
│  │ 10. Build artifacts               │                    │
│  │ 11. Duplicate site dirs           │                    │
│  └──────────┬──────────────────────┘                    │
│             │                                            │
│         ┌───┴───┐                                        │
│         ▼       ▼                                        │
│  ┌──────────┐  ┌──────────────┐  ┌────────────────┐    │
│  │ Reconcile│  │ Alert Engine │  │ Audit Logger   │    │
│  │ Engine   │  │ (cooldown)   │  │ (watchdog.log) │    │
│  │ (auto-   │  │              │  │                │    │
│  │  repair) │  │              │  │                │    │
│  └──────────┘  └──────────────┘  └────────────────┘    │
│                                                          │
│  ┌─────────────────────────────────────────────────┐    │
│  │        watchdog-state.json (persistence)         │    │
│  │  lastCheckAt, checkCount, fixesApplied, alerts   │    │
│  └─────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
```

---

## Design Principles

| Principle | Source | Implementation |
|-----------|--------|----------------|
| Reconcile Loop (watch→compare→fix→repeat) | K8s controller-runtime | Core polling cycle |
| Polling Cycle + ordered checks | Babysitarr | 11 checks run every 60s in sequence |
| Period + Grace heartbeat model | Healthchecks.io | Per-phase thresholds (BUILDING 60s/300s, SOURCING 120s/600s) |
| State persistence to JSON | Babysitarr / PM2 | `watchdog-state.json` survives restarts |
| Rate-limited alerting | Babysitarr | 30min cooldown per alert key |
| Exponential backoff retry | controller-runtime | Consecutive fail → 30min cooldown |
| Atomic writes | PM2 | `.tmp` + `rename` for all JSON writes |
| File-level mutex | Chokidar `awaitWriteFinish` | mtime freshness check + retry on read |

---

## CLI Modes

| Mode | Command | Description |
|------|---------|-------------|
| Dry-run (default) | `node watchdog.mjs` | Report only, no modifications |
| Status | `node watchdog.mjs --status` | One-shot: run checks, print report, exit |
| Fix | `node watchdog.mjs --fix` | Auto-repair fixable issues + report |
| Fix (no backup) | `node watchdog.mjs --fix --force` | Skip backups (emergency only) |
| Daemon | `node watchdog.mjs --daemon` | Continuous polling (use with `--fix` or alone) |
| Verbose | `node watchdog.mjs -v` | Show detailed check output |

---

## 11 Health Checks

| # | Check | Severity | Auto-Fix | Description |
|---|-------|----------|----------|-------------|
| 1 | stateConsistency | BLOCKING | YES | Phase order valid, no gaps |
| 2 | heartbeatFreshness | WARNING | no | Heartbeat within per-phase grace period |
| 3 | crossFileDrift | BLOCKING | YES | registry ↔ backlog ↔ deploy-status aligned |
| 4 | orphanSites | WARNING | YES | Sites in `sites/` but not in registry |
| 5 | backlogLag | BLOCKING | YES | Build complete but backlog still pending |
| 6 | schedulerLiveness | WARNING | no | factory-state.json exists, heartbeat fresh |
| 7 | diskSpace | BLOCKING | no | Disk has > thresholdGB free |
| 8 | portConflict | WARNING | no | No two sites share same port |
| 9 | nodeModulesIntegrity | WARNING | no | Sites with package.json have node_modules |
| 10 | buildArtifacts | BLOCKING | no | BUILDING completed → .next/BUILD_ID exists |
| 11 | duplicateSiteDirs | WARNING | no | No duplicate siteId across directories |

---

## Reconcile Strategies

| Fix Type | What It Does |
|----------|-------------|
| fix_state_consistency | Reset `currentPhase` to last valid completed phase + 1 |
| fix_cross_file_drift | Add missing sites to `registry.json` and `deploy-status.json` |
| register_orphan_sites | Register orphan site dirs into `registry.json` with auto-allocated port |
| fix_backlog_lag | Update backlog entry `status` to `completed` when site is READY_FOR_DEPLOY |

### Safety Measures

- Every fix backs up the original file to `factory/watchdog-backups/{timestamp}/`
- Writes are atomic (`.tmp` + `rename`)
- Max 1 fix per cycle (prevents cascading errors)
- Same file cooldown: 5min between fixes to same file
- Consecutive failure cooldown: 3 failures → 30min pause
- `--force` flag skips backups (emergency use only)
- mtime freshness check: skips files modified < 2s ago

---

## Configuration

All thresholds are in `watchdog.config.json`. Edit and restart watchdog to apply.

Key settings:

```json
{
  "pollIntervalSec": 60,
  "dryRunDefault": true,
  "heartbeat": {
    "phases": {
      "BUILDING": { "periodSec": 60, "graceSec": 300 },
      "PRODUCT_SOURCING": { "periodSec": 120, "graceSec": 600 },
      "READY_FOR_DEPLOY": { "check": false }
    }
  },
  "reconcile": {
    "maxFixesPerCycle": 1,
    "sameFileCooldownSec": 300,
    "consecutiveFailCooldownMin": 30
  },
  "alerts": {
    "cooldownMin": 30
  },
  "backups": {
    "maxCount": 50,
    "maxAgeDays": 7
  }
}
```

---

## File Manifest

```
factory/watchdog/
├── watchdog.mjs              # Main daemon: CLI, polling loop, state persistence
├── checks.mjs                # 11 health check implementations
├── reconcile.mjs             # 4 fix strategies + backup + atomic write
├── alerts.mjs                # Rate-limited alerting with cooldown
├── watchdog.config.json      # All thresholds and policies
├── watchdog-state.json       # Runtime state (auto-generated)
├── watchdog.log              # Audit log (auto-generated)
├── register-watchdog.ps1     # PM2 / Task Scheduler registration
└── README.md                 # This file

factory/
├── watchdog-backups/         # Pre-fix backups (auto-cleaned)
└── alerts.json               # Active + resolved alerts
```

---

## PM2 Integration

```powershell
# Install PM2 globally
npm install -g pm2

# Start watchdog
pm2 start factory/watchdog/watchdog.mjs --name factory-watchdog -- --fix --daemon

# View logs
pm2 logs factory-watchdog

# Restart after config change
pm2 restart factory-watchdog

# Enable boot persistence
pm2 save
pm2 startup
```

---

## Troubleshooting

| Problem | Cause | Fix |
|---------|-------|-----|
| Watchdog not running | Process crashed | Check `watchdog.log`, restart with `pm2 restart` |
| Alerts not firing | Cooldown active | Check `alerts.json` for `lastRaisedAt` |
| Fixes not applying | Dry-run mode | Use `--fix` flag or set `dryRunDefault: false` in config |
| Backup directory growing | Cleanup not running | Check `watchdog-state.json` checkCount, run `cleanupOldBackups` manually |
| "file recently modified" | Scheduler writing simultaneously | Wait for next cycle; mtime check will pass |
| Consecutive failures | Repeated fix attempts failing | Check `watchdog.log` for fix errors; review `cooldownUntil` in state |

---

## Integration with Other Agents

| Agent | Relationship |
|-------|-------------|
| Factory Lead (Scheduler) | Watchdog monitors scheduler's state files; does NOT start/stop scheduler |
| Design Architect | Watchdog does not interact (design files are not state files) |
| Product Sourcer | Watchdog does not interact |
| Build Engineer | Watchdog checks build artifacts (.next/BUILD_ID) |
| Design Reviewer | Watchdog does not interact |
| Deploy Preparer | Watchdog checks deploy-status.json alignment |
| **Watchdog** | Reads ALL state files, repairs consistency, never touches business code |

---

## Audit Trail

Every fix is logged to `watchdog.log` with:
- Timestamp
- Check name
- File modified
- Fix description
- Backup path

Every alert is persisted to `alerts.json` with:
- First raised timestamp
- Last raised timestamp
- Raise count
- Resolution timestamp
