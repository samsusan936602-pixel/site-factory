#!/usr/bin/env node
/**
 * Factory Watchdog Daemon v1.0
 *
 * Monitors factory state files for drift, staleness, and inconsistency.
 * Auto-repairs fixable issues, alerts on unfixable ones.
 *
 * Inspired by:
 *  - K8s controller-runtime (reconcile loop pattern)
 *  - Babysitarr (polling cycle + stuck detection)
 *  - Healthchecks.io (Period + Grace heartbeat model)
 *  - PM2 (process management)
 *
 * Usage:
 *   node watchdog.mjs               # dry-run mode (default): report only
 *   node watchdog.mjs --fix         # fix mode: auto-repair + report
 *   node watchdog.mjs --fix --force # fix mode: skip backups (emergency)
 *   node watchdog.mjs --status      # one-shot: run checks, print report, exit
 *   node watchdog.mjs --daemon      # continuous: poll every N seconds
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync, renameSync, copyFileSync, rmSync, appendFileSync } from 'node:fs';
import { join, resolve, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, execSync } from 'node:child_process';

// ─── PATHS ──────────────────────────────────────────────────────
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const FACTORY_ROOT = resolve(__dirname, '..');
const PROJECT_ROOT = resolve(FACTORY_ROOT, '..');
const CONFIG_PATH = join(__dirname, 'watchdog.config.json');

// ─── CLI ARGS ───────────────────────────────────────────────────
const args = process.argv.slice(2);
const mode = args.includes('--status') ? 'status'
  : args.includes('--daemon') ? 'daemon'
  : args.includes('--fix') ? 'fix'
  : 'dryrun';
const forceNoBackup = args.includes('--force');
const verbose = args.includes('--verbose') || args.includes('-v');

// ─── CONFIG LOADING ─────────────────────────────────────────────
function loadConfig() {
  const raw = readFileSync(CONFIG_PATH, 'utf8');
  const cfg = JSON.parse(raw);
  // Resolve relative paths to absolute
  cfg._abs = {
    factoryRoot: FACTORY_ROOT,
    projectRoot: PROJECT_ROOT,
    registry: join(PROJECT_ROOT, cfg.paths.registry),
    backlog: join(PROJECT_ROOT, cfg.paths.backlog),
    deployStatus: join(PROJECT_ROOT, cfg.paths.deployStatus),
    factoryState: join(PROJECT_ROOT, cfg.paths.factoryState),
    sitesRoot: join(PROJECT_ROOT, cfg.paths.sitesRoot),
    stateLint: join(PROJECT_ROOT, cfg.paths.stateLint),
    watchdogState: join(PROJECT_ROOT, cfg.watchdogStatePath),
    watchdogLog: join(PROJECT_ROOT, cfg.watchdogLogPath),
    alertsFile: join(PROJECT_ROOT, cfg.alerts.filePath),
    backupsDir: join(PROJECT_ROOT, cfg.backups.dir),
  };
  return cfg;
}

// ─── UTILITIES ──────────────────────────────────────────────────
function readJSON(path, fallback) {
  if (!existsSync(path)) return fallback;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const raw = readFileSync(path, 'utf8');
      return JSON.parse(raw);
    } catch (e) {
      if (attempt < 2) {
        // Wait 200ms before retry (file might be mid-write)
        const start = Date.now();
        while (Date.now() - start < 200) { /* busy wait */ }
      } else {
        return fallback;
      }
    }
  }
  return fallback;
}

function writeJSONAtomic(path, data) {
  const tmp = path + '.tmp';
  writeFileSync(tmp, JSON.stringify(data, null, 2));
  renameSync(tmp, path);
}

function writeLog(msg) {
  const ts = new Date().toISOString();
  const line = `[${ts}] ${msg}\n`;
  appendFileSync(config._abs.watchdogLog, line, { flag: 'a' });
  if (verbose || mode === 'status') console.log(line.trimEnd());
}

function isFreshMtime(filePath, freshnessMs) {
  if (!existsSync(filePath)) return false;
  const stat = statSync(filePath);
  return (Date.now() - stat.mtimeMs) < freshnessMs;
}

// Colors for console output
const C = {
  reset: '\x1b[0m', green: '\x1b[32m', yellow: '\x1b[33m',
  red: '\x1b[31m', cyan: '\x1b[36m', gray: '\x1b[90m', bold: '\x1b[1m',
};
function colorText(text, color) {
  if (process.stdout.isTTY) return `${C[color]}${text}${C.reset}`;
  return text;
}

// ─── WATCHDOG STATE ─────────────────────────────────────────────
function initWatchdogState() {
  const statePath = config._abs.watchdogState;
  if (existsSync(statePath)) {
    return readJSON(statePath, null);
  }
  return {
    startedAt: new Date().toISOString(),
    lastCheckAt: null,
    checkCount: 0,
    totalFixesApplied: 0,
    consecutiveFailures: 0,
    cooldownUntil: null,
    fixHistory: [],
    alertHistory: [],
    lastResults: null,
  };
}

function saveWatchdogState(state) {
  mkdirSync(dirname(config._abs.watchdogState), { recursive: true });
  writeJSONAtomic(config._abs.watchdogState, state);
}

// ─── IMPORT CHECK MODULES ───────────────────────────────────────
// We import dynamically so that checks.mjs/reconcile.mjs/alerts.mjs can be
// updated independently without restarting the daemon.
async function loadModules() {
  const checks = await import(`file://${join(__dirname, 'checks.mjs').replace(/\\/g, '/')}`);
  const reconcile = await import(`file://${join(__dirname, 'reconcile.mjs').replace(/\\/g, '/')}`);
  const alerts = await import(`file://${join(__dirname, 'alerts.mjs').replace(/\\/g, '/')}`);
  return { checks, reconcile, alerts };
}

// ─── BACKUP MANAGEMENT ──────────────────────────────────────────
function createBackup(filePath, reason) {
  if (forceNoBackup) return null;
  const backupsDir = config._abs.backupsDir;
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const backupDir = join(backupsDir, ts);
  mkdirSync(backupDir, { recursive: true });
  const dest = join(backupDir, basename(filePath));
  copyFileSync(filePath, dest);

  // Write manifest
  const manifestPath = join(backupDir, 'backup-manifest.json');
  writeFileSync(manifestPath, JSON.stringify({
    timestamp: ts,
    originalFile: filePath,
    backupFile: dest,
    reason,
  }, null, 2));

  writeLog(`  backup created: ${dest} (reason: ${reason})`);
  return dest;
}

function cleanupOldBackups() {
  const backupsDir = config._abs.backupsDir;
  if (!existsSync(backupsDir)) return;

  const entries = readdirSync(backupsDir)
    .map(name => ({ name, path: join(backupsDir, name), stat: statSync(join(backupsDir, name)) }))
    .filter(e => e.stat.isDirectory())
    .sort((a, b) => b.stat.mtimeMs - a.stat.mtimeMs);

  // Keep max N backups
  const maxCount = config.backups.maxCount;
  if (entries.length > maxCount) {
    for (let i = maxCount; i < entries.length; i++) {
      rmSync(entries[i].path, { recursive: true, force: true });
      writeLog(`  backup cleanup: removed ${entries[i].name} (exceeds maxCount ${maxCount})`);
    }
  }

  // Remove backups older than maxAgeDays
  const maxAgeMs = config.backups.maxAgeDays * 24 * 60 * 60 * 1000;
  const now = Date.now();
  for (const entry of entries) {
    if (now - entry.stat.mtimeMs > maxAgeMs) {
      rmSync(entry.path, { recursive: true, force: true });
      writeLog(`  backup cleanup: removed ${entry.name} (older than ${config.backups.maxAgeDays}d)`);
    }
  }
}

// ─── HEALTH CHECK CYCLE ─────────────────────────────────────────
async function runCheckCycle(wdState, modules) {
  const cfg = config;
  const startTime = Date.now();
  writeLog('─'.repeat(60));
  writeLog(`Watchdog cycle #${wdState.checkCount + 1} started (mode: ${mode})`);

  // Run all enabled checks
  const results = await modules.checks.runAllChecks(cfg, wdState);

  // Print check results table
  const checkRows = [];
  for (const [name, result] of Object.entries(results)) {
    const icon = result.status === 'pass' ? '✓' : result.status === 'warn' ? '⚠' : '✗';
    const color = result.status === 'pass' ? 'green' : result.status === 'warn' ? 'yellow' : 'red';
    checkRows.push({
      name,
      icon,
      color,
      status: result.status.toUpperCase(),
      details: result.details || '',
      severity: result.severity || '',
      autoFix: result.autoFix ? 'YES' : 'no',
    });
  }

  // Print table
  if (mode === 'status' || verbose || mode === 'dryrun') {
    console.log('\n' + colorText('Factory Watchdog — Health Check Report', 'bold'));
    console.log(colorText('═'.repeat(60), 'gray'));
    for (const row of checkRows) {
      const line = `  ${row.icon} ${colorText(row.name.padEnd(24), row.color)} ${row.status.padEnd(8)} ${row.severity.padEnd(10)} fix:${row.autoFix.padEnd(4)} ${row.details}`;
      console.log(line);
    }
    console.log(colorText('═'.repeat(60), 'gray'));
  }

  // Count issues
  const failures = Object.entries(results).filter(([, r]) => r.status === 'fail');
  const warnings = Object.entries(results).filter(([, r]) => r.status === 'warn');
  const fixable = failures.filter(([, r]) => r.autoFix && r.fixAction);

  writeLog(`  checks: ${checkRows.length} | pass: ${checkRows.length - failures.length - warnings.length} | warn: ${warnings.length} | fail: ${failures.length} | fixable: ${fixable.length}`);

  // Process alerts for warnings and unfixable failures
  for (const [name, result] of [...warnings, ...failures.filter(([, r]) => !r.autoFix)]) {
    await modules.alerts.raiseAlert(cfg, wdState, {
      check: name,
      severity: result.severity,
      message: result.details,
      details: result.errors || [],
    });
  }

  // Auto-repair fixable issues (only in fix mode)
  let fixesApplied = 0;
  if (mode === 'fix' && fixable.length > 0) {
    // Check cooldown
    if (wdState.cooldownUntil && new Date(wdState.cooldownUntil) > new Date()) {
      writeLog(`  cooldown active until ${wdState.cooldownUntil} — skipping fixes`);
    } else {
      // Apply max N fixes per cycle
      const maxPerCycle = config.reconcile.maxFixesPerCycle;
      for (let i = 0; i < Math.min(fixable.length, maxPerCycle); i++) {
        const [name, result] = fixable[i];

        // Check same-file cooldown
        if (result.fixAction?.targetFile) {
          const targetPath = result.fixAction.targetFile;
          const recentFix = wdState.fixHistory.find(f =>
            f.file === targetPath &&
            (Date.now() - new Date(f.timestamp).getTime()) < config.reconcile.sameFileCooldownSec * 1000
          );
          if (recentFix) {
            writeLog(`  skipping fix for ${name}: file ${targetPath} was fixed recently (${recentFix.timestamp})`);
            continue;
          }
        }

        // Attempt fix
        try {
          const fixResult = await modules.reconcile.applyFix(cfg, result.fixAction, {
            createBackup,
            writeLog,
            forceNoBackup,
          });

          if (fixResult.success) {
            fixesApplied++;
            wdState.totalFixesApplied++;
            wdState.consecutiveFailures = 0;
            wdState.fixHistory.push({
              check: name,
              file: result.fixAction.targetFile,
              timestamp: new Date().toISOString(),
              description: result.fixAction.description,
              backup: fixResult.backupPath,
            });

            // Keep fixHistory bounded
            if (wdState.fixHistory.length > 100) {
              wdState.fixHistory = wdState.fixHistory.slice(-50);
            }

            writeLog(`  FIX APPLIED: ${name} — ${result.fixAction.description}`);
            console.log(colorText(`  ✓ FIXED: ${name} — ${result.fixAction.description}`, 'cyan'));
          } else {
            throw new Error(fixResult.error || 'fix returned failure');
          }
        } catch (fixError) {
          wdState.consecutiveFailures++;
          writeLog(`  FIX FAILED: ${name} — ${fixError.message}`);
          console.log(colorText(`  ✗ FIX FAILED: ${name} — ${fixError.message}`, 'red'));

          // Enter cooldown after threshold
          if (wdState.consecutiveFailures >= config.reconcile.consecutiveFailThreshold) {
            const cooldownEnd = new Date(Date.now() + config.reconcile.consecutiveFailCooldownMin * 60 * 1000);
            wdState.cooldownUntil = cooldownEnd.toISOString();
            writeLog(`  COOLDOWN: ${wdState.consecutiveFailures} consecutive failures — cooldown until ${wdState.cooldownUntil}`);
            await modules.alerts.raiseAlert(cfg, wdState, {
              check: 'reconcile',
              severity: 'BLOCKING',
              message: `Entered ${config.reconcile.consecutiveFailCooldownMin}min cooldown after ${wdState.consecutiveFailures} consecutive fix failures`,
              details: [],
            });
            break;
          }
        }
      }
    }
  } else if (mode === 'dryrun' && fixable.length > 0) {
    writeLog(`  DRY RUN: ${fixable.length} fixable issue(s) would be fixed in --fix mode:`);
    for (const [name, result] of fixable) {
      writeLog(`    → ${name}: ${result.fixAction.description}`);
      console.log(colorText(`  → DRY RUN: ${name} — ${result.fixAction.description}`, 'cyan'));
    }
  }

  // Resolve alerts for checks that now pass
  await modules.alerts.checkAndResolveAlerts(cfg, wdState, results);

  // Update watchdog state
  wdState.checkCount++;
  wdState.lastCheckAt = new Date().toISOString();
  wdState.lastResults = {
    cycle: wdState.checkCount,
    timestamp: wdState.lastCheckAt,
    duration: Date.now() - startTime,
    pass: checkRows.length - failures.length - warnings.length,
    warn: warnings.length,
    fail: failures.length,
    fixesApplied,
  };

  saveWatchdogState(wdState);

  // Periodic backup cleanup
  if (wdState.checkCount % Math.floor(config.backups.cleanupIntervalHours * 3600 / config.pollIntervalSec) === 0) {
    cleanupOldBackups();
  }

  writeLog(`  cycle completed in ${wdState.lastResults.duration}ms — ${fixesApplied} fix(es) applied`);

  return wdState.lastResults;
}

// ─── STATUS MODE (one-shot) ─────────────────────────────────────
async function runStatusMode(modules) {
  const wdState = initWatchdogState();
  console.log(colorText('\nFactory Watchdog — Status Report', 'bold'));
  console.log(colorText(`Mode: one-shot | Dry-run: ${mode === 'dryrun'} | Time: ${new Date().toISOString()}`, 'gray'));
  await runCheckCycle(wdState, modules);

  // Print watchdog state summary
  console.log('\n' + colorText('Watchdog State Summary', 'bold'));
  console.log(`  Started:          ${wdState.startedAt}`);
  console.log(`  Total checks:     ${wdState.checkCount}`);
  console.log(`  Total fixes:      ${wdState.totalFixesApplied}`);
  console.log(`  Consecutive fail: ${wdState.consecutiveFailures}`);
  console.log(`  Cooldown until:   ${wdState.cooldownUntil || 'none'}`);
  if (wdState.fixHistory.length > 0) {
    console.log(colorText('\n  Recent Fixes:', 'cyan'));
    for (const f of wdState.fixHistory.slice(-10)) {
      console.log(`    ${f.timestamp} | ${f.check} | ${f.description}`);
    }
  }
  console.log('');
}

// ─── DAEMON MODE ────────────────────────────────────────────────
async function runDaemon(modules) {
  let wdState = initWatchdogState();

  writeLog('═'.repeat(60));
  writeLog(`Factory Watchdog Daemon started — mode: ${mode}, poll: ${config.pollIntervalSec}s`);
  writeLog(`Project root: ${PROJECT_ROOT}`);
  writeLog(`Config: ${CONFIG_PATH}`);
  writeLog('═'.repeat(60));

  console.log(colorText(`
╔══════════════════════════════════════════════════╗
║        Factory Watchdog Daemon v1.0              ║
╠══════════════════════════════════════════════════╣
║  Mode: ${mode.padEnd(44)}║
║  Poll: ${(config.pollIntervalSec + 's').padEnd(44)}║
║  Dry-run (safe): ${String(mode !== 'fix').padEnd(33)}║
╚══════════════════════════════════════════════════╝
`, 'cyan'));

  // Run first cycle immediately
  await runCheckCycle(wdState, modules);

  // Schedule polling
  const intervalMs = config.pollIntervalSec * 1000;
  setInterval(async () => {
    try {
      // Reload config in case it changed
      globalThis.config = loadConfig();
      wdState = initWatchdogState();
      await runCheckCycle(wdState, modules);
    } catch (error) {
      writeLog(`FATAL: cycle error — ${error.message}`);
      console.error(colorText(`✗ FATAL: ${error.message}`, 'red'));
    }
  }, intervalMs);

  // Handle graceful shutdown
  process.on('SIGINT', () => {
    writeLog('Watchdog received SIGINT — shutting down');
    console.log(colorText('\n  Watchdog shutting down gracefully...', 'yellow'));
    saveWatchdogState(wdState);
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    writeLog('Watchdog received SIGTERM — shutting down');
    saveWatchdogState(wdState);
    process.exit(0);
  });
}

// ─── MAIN ───────────────────────────────────────────────────────
globalThis.config = loadConfig();
const config = globalThis.config;

// Ensure directories exist
mkdirSync(dirname(config._abs.watchdogState), { recursive: true });
mkdirSync(dirname(config._abs.watchdogLog), { recursive: true });
mkdirSync(config._abs.backupsDir, { recursive: true });
mkdirSync(dirname(config._abs.alertsFile), { recursive: true });

// Ensure log file exists
if (!existsSync(config._abs.watchdogLog)) {
  writeFileSync(config._abs.watchdogLog, '');
}

// Load modules and run
loadModules().then(modules => {
  if (mode === 'status') {
    runStatusMode(modules);
  } else {
    runDaemon(modules);
  }
}).catch(err => {
  console.error(colorText(`FATAL: Failed to load watchdog modules — ${err.message}`, 'red'));
  console.error(err.stack);
  process.exit(1);
});
