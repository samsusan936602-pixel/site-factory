#!/usr/bin/env node
/**
 * Factory Watchdog — Alert Engine
 *
 * Rate-limited alerting with cooldown. Writes to:
 *   1. Console (colored)
 *   2. factory/alerts.json (persistent alert log)
 *
 * Alert lifecycle: raised → active → resolved (when check passes again)
 * Cooldown: same alert won't fire again within cooldownMin
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync } from 'node:fs';
import { join, dirname } from 'node:path';

// ─── HELPERS ────────────────────────────────────────────────────
function readJSON(path, fallback) {
  if (!existsSync(path)) return fallback;
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return fallback; }
}

function writeJSONAtomic(path, data) {
  const tmp = path + '.tmp';
  writeFileSync(tmp, JSON.stringify(data, null, 2));
  renameSync(tmp, path);
}

// Colors
const C = {
  reset: '\x1b[0m', green: '\x1b[32m', yellow: '\x1b[33m',
  red: '\x1b[31m', cyan: '\x1b[36m', gray: '\x1b[90m', bold: '\x1b[1m',
};

function colorText(text, color) {
  if (process.stdout.isTTY) return `${C[color]}${text}${C.reset}`;
  return text;
}

// ─── ALERT KEY ──────────────────────────────────────────────────
// Unique key per check+severity — used for dedup/cooldown
function alertKey(check, severity) {
  return `${check}:${severity}`;
}

// ─── RAISE ALERT ────────────────────────────────────────────────
export async function raiseAlert(cfg, wdState, alertData) {
  const { check, severity, message, details = [] } = alertData;
  const key = alertKey(check, severity);
  const now = new Date().toISOString();

  // Load existing alerts
  const alertsPath = cfg._abs.alertsFile;
  const alerts = readJSON(alertsPath, []);

  // Check cooldown: has this alert been raised recently?
  const existing = (Array.isArray(alerts) ? alerts : []).find(a => a.key === key && a.status === 'active');
  if (existing) {
    const elapsed = Date.now() - new Date(existing.lastRaisedAt).getTime();
    const cooldownMs = cfg.alerts.cooldownMin * 60 * 1000;
    if (elapsed < cooldownMs) {
      // Still in cooldown, don't re-raise
      return;
    }
    // Cooldown expired, update timestamp
    existing.lastRaisedAt = now;
    existing.raiseCount = (existing.raiseCount || 1) + 1;
    existing.message = message;
    existing.details = details;
  } else {
    // New alert
    const newAlert = {
      key,
      check,
      severity,
      message,
      details,
      status: 'active',
      firstRaisedAt: now,
      lastRaisedAt: now,
      raiseCount: 1,
    };
    if (Array.isArray(alerts)) {
      alerts.push(newAlert);
    }
  }

  // Trim to maxAlerts
  const max = cfg.alerts.maxAlerts || 200;
  const trimmed = (Array.isArray(alerts) ? alerts : []).slice(-max);

  // Write
  mkdirSync(dirname(alertsPath), { recursive: true });
  writeJSONAtomic(alertsPath, trimmed);

  // Console output
  const icon = severity === 'BLOCKING' ? '🔴' : '🟡';
  const color = severity === 'BLOCKING' ? 'red' : 'yellow';
  const line = `${icon} ALERT [${severity}] ${check}: ${message}`;
  console.log(colorText(line, color));

  // Update watchdog state alert history
  wdState.alertHistory = wdState.alertHistory || [];
  wdState.alertHistory.push({ key, timestamp: now, message });
  if (wdState.alertHistory.length > 100) {
    wdState.alertHistory = wdState.alertHistory.slice(-50);
  }
}

// ─── RESOLVE ALERT ─────────────────────────────────────────────
export async function resolveAlert(cfg, wdState, check, severity) {
  const key = alertKey(check, severity);
  const alertsPath = cfg._abs.alertsFile;
  const alerts = readJSON(alertsPath, []);

  let resolved = false;
  for (const alert of (Array.isArray(alerts) ? alerts : [])) {
    if (alert.key === key && alert.status === 'active') {
      alert.status = 'resolved';
      alert.resolvedAt = new Date().toISOString();
      resolved = true;
    }
  }

  if (resolved) {
    writeJSONAtomic(alertsPath, alerts);
    const icon = '✅';
    console.log(colorText(`${icon} RESOLVED [${severity}] ${check}`, 'green'));
  }
}

// ─── CHECK AND RESOLVE ──────────────────────────────────────────
// Called after each check cycle — resolves any alerts whose checks now pass
export async function checkAndResolveAlerts(cfg, wdState, checkResults) {
  for (const [name, result] of Object.entries(checkResults)) {
    if (result.status === 'pass') {
      await resolveAlert(cfg, wdState, name, result.severity);
    }
  }
}

// ─── PRINT ACTIVE ALERTS ────────────────────────────────────────
export function printActiveAlerts(cfg) {
  const alertsPath = cfg._abs.alertsFile;
  const alerts = readJSON(alertsPath, []);
  const active = (Array.isArray(alerts) ? alerts : []).filter(a => a.status === 'active');

  if (active.length === 0) {
    console.log(colorText('\n  No active alerts', 'green'));
    return;
  }

  console.log(colorText(`\n  Active Alerts (${active.length}):`, 'yellow'));
  for (const a of active) {
    const icon = a.severity === 'BLOCKING' ? '🔴' : '🟡';
    const age = Math.floor((Date.now() - new Date(a.firstRaisedAt).getTime()) / 60000);
    console.log(`    ${icon} [${a.severity}] ${a.check}: ${a.message} (raised ${age}min ago, ${a.raiseCount}x)`);
  }
}
