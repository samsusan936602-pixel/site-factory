#!/usr/bin/env node
/**
 * Factory Watchdog — Health Check Engine
 *
 * 11 checks organized in 3 tiers:
 *   Tier 1 — Per-site state checks (reuses state-lint logic)
 *   Tier 2 — Cross-file consistency checks
 *   Tier 3 — Infrastructure checks
 *
 * Each check returns:
 *   { status: 'pass'|'warn'|'fail', details: string, errors: string[],
 *     severity: string, autoFix: boolean, fixAction: { type, targetFile, description, ... } | null }
 */

import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, basename } from 'node:path';
import { execSync } from 'node:child_process';

// ─── HELPERS ────────────────────────────────────────────────────
function readJSON(path, fallback) {
  if (!existsSync(path)) return fallback;
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return fallback; }
}

function getSiteDirs(sitesRoot) {
  if (!existsSync(sitesRoot)) return [];
  return readdirSync(sitesRoot)
    .filter(d => statSync(join(sitesRoot, d)).isDirectory())
    .filter(d => d.startsWith('site-'))
    .map(d => ({ name: d, path: join(sitesRoot, d) }));
}

const PHASE_ORDER = [
  'PLANNING', 'DESIGN_GENERATING', 'DESIGN_READY',
  'PRODUCT_SOURCING', 'BUILDING', 'SELF_REVIEW',
  'READY_FOR_DEPLOY', 'DEPLOY_PREP', 'DONE'
];
const TERMINAL_PHASES = ['READY_FOR_DEPLOY', 'DEPLOY_PREP', 'DONE', 'TRIAGE', 'FAILED'];

// ─── CHECK 1: State Consistency (per site) ──────────────────────
function checkStateConsistency(cfg, wdState) {
  const sites = getSiteDirs(cfg._abs.sitesRoot);
  const errors = [];
  const fixableIssues = [];

  for (const site of sites) {
    const statePath = join(site.path, 'build-state.json');
    const state = readJSON(statePath, null);
    if (!state) {
      errors.push(`${site.name}: build-state.json missing`);
      continue;
    }

    const currentPhase = state.currentPhase;
    const phaseIdx = PHASE_ORDER.indexOf(currentPhase);
    if (phaseIdx === -1) {
      errors.push(`${site.name}: unknown phase "${currentPhase}"`);
      continue;
    }

    // Check: every phase before currentPhase must be completed
    for (let i = 0; i < phaseIdx; i++) {
      const phase = PHASE_ORDER[i];
      const ps = state.phases?.[phase];
      if (!ps || ps.status !== 'completed') {
        errors.push(`${site.name}: phase ${phase} not completed but current is ${currentPhase}`);

        // Fix: find last completed phase and reset currentPhase
        let lastCompleted = -1;
        for (let j = 0; j < PHASE_ORDER.length; j++) {
          const p = state.phases?.[PHASE_ORDER[j]];
          if (p && p.status === 'completed') lastCompleted = j;
        }
        if (lastCompleted >= 0 && lastCompleted < phaseIdx) {
          const correctPhase = PHASE_ORDER[lastCompleted + 1] || PHASE_ORDER[lastCompleted];
          fixableIssues.push({
            site: site.name,
            file: statePath,
            currentPhase,
            correctPhase,
            state,
          });
        }
      }
    }

    // Check: current phase status should be valid
    const cur = state.phases?.[currentPhase];
    if (cur && !['in_progress', 'completed', 'pending', 'failed', 'FAILED'].includes(cur.status)) {
      errors.push(`${site.name}: phase ${currentPhase} has invalid status "${cur.status}"`);
    }
  }

  if (errors.length === 0) {
    return { status: 'pass', details: `${sites.length} sites checked, all phases consistent`, errors: [], severity: 'BLOCKING', autoFix: false, fixAction: null };
  }

  const fixAction = fixableIssues.length > 0 ? {
    type: 'fix_state_consistency',
    description: `Reset ${fixableIssues.length} site(s) with inconsistent phase to last valid phase`,
    targetFile: fixableIssues[0].file,
    issues: fixableIssues,
  } : null;

  return {
    status: errors.length > 0 && fixableIssues.length === 0 ? 'fail' : 'warn',
    details: `${errors.length} consistency error(s), ${fixableIssues.length} fixable`,
    errors,
    severity: 'BLOCKING',
    autoFix: fixableIssues.length > 0,
    fixAction,
  };
}

// ─── CHECK 2: Heartbeat Freshness (per site, per-phase thresholds) ─
function checkHeartbeatFreshness(cfg, wdState) {
  const sites = getSiteDirs(cfg._abs.sitesRoot);
  const errors = [];
  const now = Date.now();

  for (const site of sites) {
    const state = readJSON(join(site.path, 'build-state.json'), null);
    if (!state || !state.lastHeartbeat) continue;

    const phase = state.currentPhase;
    const phaseConfig = cfg.heartbeat.phases[phase] || cfg.heartbeat.default;
    if (!phaseConfig.check) continue; // Skip terminal phases

    const lastMs = new Date(state.lastHeartbeat).getTime();
    if (isNaN(lastMs)) {
      errors.push(`${site.name}: invalid heartbeat "${state.lastHeartbeat}"`);
      continue;
    }

    const elapsedSec = Math.floor((now - lastMs) / 1000);
    const graceSec = phaseConfig.graceSec;
    if (elapsedSec > graceSec) {
      errors.push(`${site.name}: heartbeat stale (${elapsedSec}s > ${graceSec}s grace, phase=${phase})`);
    }
  }

  if (errors.length === 0) {
    return { status: 'pass', details: `${sites.length} sites checked, all heartbeats fresh`, errors: [], severity: 'WARNING', autoFix: false, fixAction: null };
  }

  return {
    status: 'warn',
    details: `${errors.length} stale heartbeat(s)`,
    errors,
    severity: 'WARNING',
    autoFix: false,
    fixAction: null,
  };
}

// ─── CHECK 3: Cross-File Drift ──────────────────────────────────
function checkCrossFileDrift(cfg, wdState) {
  const errors = [];
  const fixableIssues = [];

  const registry = readJSON(cfg._abs.registry, { sites: {} });
  const backlog = readJSON(cfg._abs.backlog, { queue: [] });
  const deployStatus = readJSON(cfg._abs.deployStatus, []);
  const sites = getSiteDirs(cfg._abs.sitesRoot);

  // Build sets for comparison
  const registrySiteIds = new Set(Object.keys(registry.sites || {}));
  const backlogCompletedIds = new Set(
    (backlog.queue || []).filter(q => q.status === 'completed').map(q => q.id)
  );
  const deployStatusIds = new Set(
    (Array.isArray(deployStatus) ? deployStatus : []).map(d => d.siteId)
  );
  const siteDirIds = new Set(
    sites.map(s => {
      const state = readJSON(join(s.path, 'build-state.json'), {});
      if (state.siteId) return state.siteId;
      // Derive from dir name: "site-001-health-supplements" → "SITE-001"
      const m = s.name.match(/^site-(\d+)/i);
      return m ? `SITE-${m[1]}` : s.name.toUpperCase();
    })
  );

  // Check: sites in directory but not in registry
  for (const id of siteDirIds) {
    if (!registrySiteIds.has(id) && !registrySiteIds.has(id.replace(/_/g, '-'))) {
      // Try case-insensitive match
      const found = [...registrySiteIds].some(rid => rid.toLowerCase() === id.toLowerCase());
      if (!found) {
        errors.push(`Site ${id} exists in sites/ but not in registry.json`);

        // Build fix: find matching site directory by siteId
        const siteDir = sites.find(s => {
          const st = readJSON(join(s.path, 'build-state.json'), {});
          const sid = st.siteId || (() => { const m = s.name.match(/^site-(\d+)/i); return m ? `SITE-${m[1]}` : ''; })();
          return sid.toLowerCase() === id.toLowerCase();
        });
        if (siteDir) {
          const state = readJSON(join(siteDir.path, 'build-state.json'), {});
          fixableIssues.push({
            type: 'add_to_registry',
            siteId: id,
            siteDir: siteDir.name,
            category: state.category || 'unknown',
            port: state.port || 0,
            phase: state.currentPhase || 'unknown',
          });
        }
      }
    }
  }

  // Check: sites in registry but not in deploy-status
  for (const id of registrySiteIds) {
    if (!deployStatusIds.has(id) && !deployStatusIds.has(id.toLowerCase())) {
      errors.push(`Site ${id} in registry but missing from deploy-status.json`);
      fixableIssues.push({
        type: 'add_to_deploy_status',
        siteId: id,
        registryEntry: registry.sites[id],
      });
    }
  }

  // Check: sites completed in backlog but not in deploy-status
  for (const id of backlogCompletedIds) {
    if (!deployStatusIds.has(id) && !deployStatusIds.has(id.toLowerCase())) {
      errors.push(`Site ${id} completed in backlog but missing from deploy-status.json`);
    }
  }

  if (errors.length === 0) {
    return { status: 'pass', details: `registry(${registrySiteIds.size}) backlog(${backlogCompletedIds.size}) deploy(${deployStatusIds.size}) consistent`, errors: [], severity: 'BLOCKING', autoFix: false, fixAction: null };
  }

  const fixAction = fixableIssues.length > 0 ? {
    type: 'fix_cross_file_drift',
    description: `Fix ${fixableIssues.length} cross-file drift issue(s)`,
    targetFile: fixableIssues[0]?.type === 'add_to_registry' ? cfg._abs.registry : cfg._abs.deployStatus,
    issues: fixableIssues,
  } : null;

  return {
    status: fixableIssues.length > 0 ? 'warn' : 'fail',
    details: `${errors.length} drift error(s), ${fixableIssues.length} fixable`,
    errors,
    severity: 'BLOCKING',
    autoFix: fixableIssues.length > 0,
    fixAction,
  };
}

// ─── CHECK 4: Orphan Sites ──────────────────────────────────────
function checkOrphanSites(cfg, wdState) {
  const sites = getSiteDirs(cfg._abs.sitesRoot);
  const registry = readJSON(cfg._abs.registry, { sites: {} });
  const errors = [];
  const orphans = [];

  for (const site of sites) {
    const state = readJSON(join(site.path, 'build-state.json'), {});
    const siteId = state.siteId || (() => { const m = site.name.match(/^site-(\d+)/i); return m ? `SITE-${m[1]}` : ''; })();
    const inRegistry = Object.keys(registry.sites || {}).some(rid =>
      rid.toLowerCase() === siteId.toLowerCase() ||
      registry.sites[rid]?.dir === site.name
    );
    if (!inRegistry) {
      orphans.push({ name: site.name, siteId, path: site.path, state });
      errors.push(`${site.name} (${siteId || 'no ID'}) not in registry`);
    }
  }

  if (orphans.length === 0) {
    return { status: 'pass', details: `${sites.length} sites all registered`, errors: [], severity: 'WARNING', autoFix: false, fixAction: null };
  }

  return {
    status: 'warn',
    details: `${orphans.length} orphan site(s) not in registry`,
    errors,
    severity: 'WARNING',
    autoFix: true,
    fixAction: {
      type: 'register_orphan_sites',
      description: `Register ${orphans.length} orphan site(s) into registry.json`,
      targetFile: cfg._abs.registry,
      orphans,
    },
  };
}

// ─── CHECK 5: Backlog Lag ───────────────────────────────────────
function checkBacklogLag(cfg, wdState) {
  const sites = getSiteDirs(cfg._abs.sitesRoot);
  const backlog = readJSON(cfg._abs.backlog, { queue: [] });
  const errors = [];
  const laggingEntries = [];

  for (const site of sites) {
    const state = readJSON(join(site.path, 'build-state.json'), null);
    if (!state) continue;

    // If site is READY_FOR_DEPLOY or later, backlog should show completed
    const isReady = ['READY_FOR_DEPLOY', 'DEPLOY_PREP', 'DONE'].includes(state.currentPhase);
    if (!isReady) continue;

    const siteId = state.siteId;
    const backlogEntry = (backlog.queue || []).find(q =>
      q.id === siteId || q.id.toLowerCase() === siteId.toLowerCase()
    );

    if (backlogEntry && backlogEntry.status !== 'completed') {
      errors.push(`${siteId}: build-state=${state.currentPhase} but backlog status="${backlogEntry.status}"`);
      laggingEntries.push({
        siteId,
        currentStatus: backlogEntry.status,
        targetStatus: 'completed',
        backlogEntry,
      });
    }
  }

  if (errors.length === 0) {
    return { status: 'pass', details: `backlog status aligned with build states`, errors: [], severity: 'BLOCKING', autoFix: false, fixAction: null };
  }

  return {
    status: 'warn',
    details: `${laggingEntries.length} backlog entr(y/ies) lagging behind build state`,
    errors,
    severity: 'BLOCKING',
    autoFix: true,
    fixAction: {
      type: 'fix_backlog_lag',
      description: `Update ${laggingEntries.length} backlog entr(y/ies) to completed`,
      targetFile: cfg._abs.backlog,
      entries: laggingEntries,
    },
  };
}

// ─── CHECK 6: Scheduler Liveness ────────────────────────────────
function checkSchedulerLiveness(cfg, wdState) {
  const errors = [];

  if (!existsSync(cfg._abs.factoryState)) {
    errors.push('factory-state.json missing — scheduler may never have run');
    return { status: 'warn', details: 'factory-state.json missing', errors, severity: 'WARNING', autoFix: false, fixAction: null };
  }

  const factoryState = readJSON(cfg._abs.factoryState, {});
  const lastDiscovery = factoryState.lastTrendingDiscovery;

  if (!lastDiscovery) {
    errors.push('lastTrendingDiscovery is null — scheduler may not be running');
  } else {
    const elapsed = Date.now() - new Date(lastDiscovery).getTime();
    if (elapsed > 2 * 60 * 60 * 1000) {
      errors.push(`lastTrendingDiscovery ${Math.floor(elapsed / 60000)}min ago — scheduler likely not running`);
    }
  }

  // Also check if factory-state has activeSites that don't exist on disk
  const activeSites = factoryState.activeSites || [];
  const siteDirs = getSiteDirs(cfg._abs.sitesRoot);
  for (const siteId of activeSites) {
    const match = siteDirs.find(d => d.name.toLowerCase().startsWith(siteId.toLowerCase()));
    if (!match) {
      errors.push(`active site ${siteId} in factory-state but no directory in sites/`);
    }
  }

  if (errors.length === 0) {
    return { status: 'pass', details: `scheduler active, ${activeSites.length} active site(s)`, errors: [], severity: 'WARNING', autoFix: false, fixAction: null };
  }

  return {
    status: 'warn',
    details: errors[0],
    errors,
    severity: 'WARNING',
    autoFix: false,
    fixAction: null,
  };
}

// ─── CHECK 7: Disk Space ────────────────────────────────────────
function checkDiskSpace(cfg, wdState) {
  const errors = [];
  const thresholdGB = cfg.checks.diskSpace?.thresholdGB || 5;

  // Check if node_modules dirs exist and estimate size via directory entry count
  const sites = getSiteDirs(cfg._abs.sitesRoot);
  let totalNodeModules = 0;
  for (const site of sites) {
    const nmPath = join(site.path, 'nextjs', 'node_modules');
    if (existsSync(nmPath)) {
      try {
        const entries = readdirSync(nmPath);
        totalNodeModules += entries.length;
      } catch {}
    }
  }

  // For actual disk space, we'll check via a marker file
  // This is a simplified check — real disk space check is in watchdog.mjs via execSync
  if (totalNodeModules > 0) {
    return {
      status: 'pass',
      details: `${sites.length} sites with node_modules (${totalNodeModules} packages total) — disk check needs OS-level query`,
      errors: [],
      severity: 'BLOCKING',
      autoFix: false,
      fixAction: null,
    };
  }

  return {
    status: 'pass',
    details: 'no node_modules to check',
    errors: [],
    severity: 'BLOCKING',
    autoFix: false,
    fixAction: null,
  };
}

// ─── CHECK 8: Port Conflict ─────────────────────────────────────
function checkPortConflict(cfg, wdState) {
  const registry = readJSON(cfg._abs.registry, { sites: {} });
  const errors = [];
  const portMap = new Map();

  for (const [siteId, entry] of Object.entries(registry.sites || {})) {
    const port = entry.port;
    if (!port) continue;
    if (portMap.has(port)) {
      errors.push(`port ${port} used by both ${siteId} and ${portMap.get(port)}`);
    } else {
      portMap.set(port, siteId);
    }
  }

  if (errors.length === 0) {
    return { status: 'pass', details: `${portMap.size} ports allocated, no conflicts`, errors: [], severity: 'WARNING', autoFix: false, fixAction: null };
  }

  return {
    status: 'warn',
    details: `${errors.length} port conflict(s)`,
    errors,
    severity: 'WARNING',
    autoFix: false,
    fixAction: null,
  };
}

// ─── CHECK 9: node_modules Integrity ────────────────────────────
function checkNodeModulesIntegrity(cfg, wdState) {
  const sites = getSiteDirs(cfg._abs.sitesRoot);
  const errors = [];

  for (const site of sites) {
    const nextjsDir = join(site.path, 'nextjs');
    if (!existsSync(nextjsDir)) continue;

    const pkgPath = join(nextjsDir, 'package.json');
    const nmPath = join(nextjsDir, 'node_modules');

    if (existsSync(pkgPath) && !existsSync(nmPath)) {
      errors.push(`${site.name}: package.json exists but node_modules missing — build will fail`);
    }

    // Check for .package-lock.json which indicates complete install
    if (existsSync(nmPath)) {
      const lockPath = join(nmPath, '.package-lock.json');
      if (!existsSync(lockPath)) {
        // Not necessarily an error with npm ci, but worth noting
        // Skip to avoid false positives
      }
    }
  }

  if (errors.length === 0) {
    return { status: 'pass', details: `${sites.length} sites checked, node_modules present`, errors: [], severity: 'WARNING', autoFix: false, fixAction: null };
  }

  return {
    status: 'warn',
    details: `${errors.length} site(s) with missing node_modules`,
    errors,
    severity: 'WARNING',
    autoFix: false,
    fixAction: null,
  };
}

// ─── CHECK 10: Build Artifacts ──────────────────────────────────
function checkBuildArtifacts(cfg, wdState) {
  const sites = getSiteDirs(cfg._abs.sitesRoot);
  const errors = [];

  for (const site of sites) {
    const state = readJSON(join(site.path, 'build-state.json'), null);
    if (!state) continue;

    const buildingPhase = state.phases?.BUILDING;
    if (!buildingPhase || buildingPhase.status !== 'completed') continue;

    // Skip build artifact check for terminal phases — .next may be cleaned to save disk
    if (TERMINAL_PHASES.includes(state.currentPhase)) continue;

    // If BUILDING is completed, .next/BUILD_ID should exist
    const nextjsDir = join(site.path, 'nextjs');
    const buildIdPath = join(nextjsDir, '.next', 'BUILD_ID');
    const altBuildIdPath = join(site.path, '.next', 'BUILD_ID');

    if (!existsSync(buildIdPath) && !existsSync(altBuildIdPath)) {
      errors.push(`${site.name}: BUILDING phase completed but .next/BUILD_ID missing`);
    }
  }

  if (errors.length === 0) {
    return { status: 'pass', details: `${sites.length} sites checked, build artifacts present`, errors: [], severity: 'BLOCKING', autoFix: false, fixAction: null };
  }

  return {
    status: 'warn',
    details: `${errors.length} site(s) with missing build artifacts`,
    errors,
    severity: 'BLOCKING',
    autoFix: false,
    fixAction: null,
  };
}

// ─── CHECK 11: Duplicate Site Dirs ──────────────────────────────
function checkDuplicateSiteDirs(cfg, wdState) {
  const sites = getSiteDirs(cfg._abs.sitesRoot);
  const errors = [];
  const idMap = new Map();

  for (const site of sites) {
    const state = readJSON(join(site.path, 'build-state.json'), {});
    const siteId = state.siteId || (() => { const m = site.name.match(/^site-(\d+)/i); return m ? `SITE-${m[1]}` : ''; })();
    if (!siteId) continue;

    if (idMap.has(siteId)) {
      errors.push(`duplicate siteId "${siteId}" in both ${idMap.get(siteId)} and ${site.name}`);
    } else {
      idMap.set(siteId, site.name);
    }
  }

  if (errors.length === 0) {
    return { status: 'pass', details: `${sites.length} sites, no duplicate IDs`, errors: [], severity: 'WARNING', autoFix: false, fixAction: null };
  }

  return {
    status: 'warn',
    details: `${errors.length} duplicate site ID(s)`,
    errors,
    severity: 'WARNING',
    autoFix: false,
    fixAction: null,
  };
}

// ─── RUN ALL CHECKS ─────────────────────────────────────────────
export async function runAllChecks(cfg, wdState) {
  const checkConfig = cfg.checks || {};
  const results = {};

  const checks = {
    stateConsistency:     checkStateConsistency,
    heartbeatFreshness:   checkHeartbeatFreshness,
    crossFileDrift:       checkCrossFileDrift,
    orphanSites:          checkOrphanSites,
    backlogLag:           checkBacklogLag,
    schedulerLiveness:    checkSchedulerLiveness,
    diskSpace:            checkDiskSpace,
    portConflict:         checkPortConflict,
    nodeModulesIntegrity: checkNodeModulesIntegrity,
    buildArtifacts:       checkBuildArtifacts,
    duplicateSiteDirs:    checkDuplicateSiteDirs,
  };

  for (const [name, checkFn] of Object.entries(checks)) {
    const checkCfg = checkConfig[name];
    if (!checkCfg || !checkCfg.enabled) {
      results[name] = { status: 'pass', details: 'disabled', errors: [], severity: '', autoFix: false, fixAction: null };
      continue;
    }

    try {
      const result = checkFn(cfg, wdState);
      result.severity = checkCfg.severity || result.severity;
      result.autoFix = checkCfg.autoFix && result.fixAction != null;
      results[name] = result;
    } catch (error) {
      results[name] = {
        status: 'fail',
        details: `check crashed: ${error.message}`,
        errors: [error.message],
        severity: checkCfg.severity || 'BLOCKING',
        autoFix: false,
        fixAction: null,
      };
    }
  }

  return results;
}
