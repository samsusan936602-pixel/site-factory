#!/usr/bin/env node
// State Lint — 状态一致性门禁
// 防止状态文件互相矛盾，避免"声称完成但实际未完成"
// 用法: node lint.mjs --site <siteDir>

import { readFileSync, existsSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
function option(name, fallback) { const idx = args.indexOf(`--${name}`); return idx === -1 ? fallback : args[idx + 1] ?? fallback; }

const siteDir = option('site', process.cwd());
const reportPath = join(siteDir, 'state-lint-report.json');

function readJSON(path, fallback) {
  if (!existsSync(path)) return fallback;
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return fallback; }
}

// ─── Check 1: 状态一致性 ───────────────────────────────────────
function checkStateConsistency(siteDir) {
  const errors = [];
  const state = readJSON(join(siteDir, 'build-state.json'), null);
  if (!state) return { status: 'fail', details: 'build-state.json missing', errors: ['build-state.json not found'] };

  const phaseOrder = ['PLANNING', 'DESIGN_GENERATING', 'DESIGN_READY', 'PRODUCT_SOURCING', 'BUILDING', 'SELF_REVIEW', 'READY_FOR_DEPLOY'];
  const currentIdx = phaseOrder.indexOf(state.currentPhase);

  // Every phase before currentPhase must be completed
  for (let i = 0; i < currentIdx; i++) {
    const phase = phaseOrder[i];
    const phaseState = state.phases?.[phase];
    if (!phaseState || phaseState.status !== 'completed') {
      errors.push(`phase ${phase} not completed but current phase is ${state.currentPhase}`);
    }
  }
  // Current phase should be in_progress or completed or failed
  const cur = state.phases?.[state.currentPhase];
  if (cur && !['in_progress', 'completed', 'failed', 'FAILED', 'TRIAGE'].includes(cur.status)) {
    errors.push(`current phase ${state.currentPhase} has invalid status: ${cur.status}`);
  }

  return errors.length === 0
    ? { status: 'pass', details: `state consistent, current=${state.currentPhase}` }
    : { status: 'fail', details: 'state consistency failed', errors };
}

// ─── Check 2: UTF-8 validity ────────────────────────────────────
function checkUTF8(siteDir) {
  const errors = [];
  const filesToCheck = ['DESIGN_SYSTEM.md', 'color-tokens.css', 'requirements.md', 'page-diagram.md'];
  for (const f of filesToCheck) {
    const path = join(siteDir, f);
    if (!existsSync(path)) continue;
    try {
      const buf = readFileSync(path);
      // Detect invalid UTF-8: try decode, catch replacement chars
      const text = buf.toString('utf8');
      if (text.includes('�')) {
        errors.push(`${f} contains replacement char (invalid UTF-8)`);
      }
    } catch {
      errors.push(`${f} cannot be read as UTF-8`);
    }
  }
  return errors.length === 0
    ? { status: 'pass', details: 'all docs valid UTF-8' }
    : { status: 'fail', details: 'UTF-8 check failed', errors };
}

// ─── Check 3: Required artifacts per phase ──────────────────────
function checkArtifacts(siteDir) {
  const errors = [];
  const state = readJSON(join(siteDir, 'build-state.json'), null);
  if (!state) return { status: 'fail', details: 'build-state.json missing', errors: ['no state'] };

  const phaseOrder = ['PLANNING', 'DESIGN_GENERATING', 'DESIGN_READY', 'PRODUCT_SOURCING', 'BUILDING', 'SELF_REVIEW', 'READY_FOR_DEPLOY'];
  const currentIdx = phaseOrder.indexOf(state.currentPhase);

  // For each completed phase, verify its expected outputs exist
  const expectedArtifacts = {
    DESIGN_GENERATING: ['DESIGN_SYSTEM.md', 'color-tokens.css'],
    BUILDING: ['package.json', 'app/layout.tsx', 'app/page.tsx'],
    PRODUCT_SOURCING: ['data/products.json'],
    SELF_REVIEW: ['reality-probe-report.json'],
  };

  for (let i = 0; i <= currentIdx; i++) {
    const phase = phaseOrder[i];
    const expected = expectedArtifacts[phase];
    if (!expected) continue;
    for (const artifact of expected) {
      if (!existsSync(join(siteDir, artifact))) {
        errors.push(`phase ${phase} completed but missing artifact: ${artifact}`);
      }
    }
  }

  return errors.length === 0
    ? { status: 'pass', details: 'all phase artifacts present' }
    : { status: 'fail', details: 'artifact check failed', errors };
}

// ─── Check 4: Heartbeat freshness ───────────────────────────────
function checkHeartbeat(siteDir) {
  const errors = [];
  const state = readJSON(join(siteDir, 'build-state.json'), null);
  if (!state) return { status: 'fail', details: 'build-state.json missing', errors: ['no state'] };

  if (state.currentPhase !== 'READY_FOR_DEPLOY' && state.currentPhase !== 'TRIAGE') {
    const last = new Date(state.lastHeartbeat).getTime();
    const stale = Date.now() - last > 300000; // 5 min
    if (stale) {
      errors.push(`heartbeat stale: ${state.lastHeartbeat} (>${(Date.now()-last)/1000}s ago)`);
    }
  }

  return errors.length === 0
    ? { status: 'pass', details: `heartbeat fresh: ${state.lastHeartbeat}` }
    : { status: 'fail', details: 'heartbeat stale', errors };
}

// ─── Main ───────────────────────────────────────────────────────
function main() {
  console.log(`\n=== State Lint: ${siteDir} ===`);
  const checks = {
    'state-consistency': checkStateConsistency(siteDir),
    'utf8': checkUTF8(siteDir),
    'artifacts': checkArtifacts(siteDir),
    'heartbeat': checkHeartbeat(siteDir),
  };

  const allPass = Object.values(checks).every(c => c.status === 'pass');
  const errors = Object.entries(checks)
    .filter(([, c]) => c.status === 'fail')
    .flatMap(([name, c]) => (c.errors ?? []).map(e => `${name}: ${e}`));

  const report = { siteDir, passed: allPass, checks, errors, timestamp: new Date().toISOString() };
  mkdirSync(siteDir, { recursive: true });
  writeFileSync(reportPath, JSON.stringify(report, null, 2));

  for (const [name, c] of Object.entries(checks)) {
    const icon = c.status === 'pass' ? '✓' : '✗';
    console.log(`  ${icon} ${name}: ${c.status} — ${c.details}`);
  }
  console.log(`\n  Result: ${allPass ? 'PASS' : `FAIL — ${errors.length} error(s)`}`);
  if (!allPass) process.exit(1);
}

main();
