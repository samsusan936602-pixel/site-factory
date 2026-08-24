#!/usr/bin/env node
/**
 * Factory Watchdog — Reconcile Engine
 *
 * Applies fixes for detected drift. Each fix is atomic:
 *   1. Backup original file (unless --force)
 *   2. Apply fix to in-memory copy
 *   3. Write atomically (tmp + rename)
 *   4. Verify by re-reading
 *
 * Fix types:
 *   - fix_state_consistency: Reset currentPhase to last valid phase
 *   - fix_cross_file_drift:  Add missing sites to registry / deploy-status
 *   - register_orphan_sites: Register sites not in registry
 *   - fix_backlog_lag:       Update backlog entries to completed
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync, statSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';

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

function isFreshMtime(filePath, freshnessMs) {
  if (!existsSync(filePath)) return false;
  const stat = statSync(filePath);
  return (Date.now() - stat.mtimeMs) < freshnessMs;
}

// ─── FIX 1: State Consistency ───────────────────────────────────
function fixStateConsistency(fixAction, ctx) {
  const { issues } = fixAction;
  let fixed = 0;
  const errors = [];

  for (const issue of issues) {
    const { file: statePath, correctPhase, state } = issue;

    // Check mtime freshness — skip if file was just written
    if (isFreshMtime(statePath, 2000)) {
      errors.push(`${issue.site}: file recently modified, skipping`);
      continue;
    }

    // Backup
    const backup = ctx.createBackup(statePath, `fix_state_consistency:${issue.site}`);

    // Apply fix
    const newState = { ...state, currentPhase: correctPhase };

    // Mark the old phase as failed, the correct phase as in_progress
    if (newState.phases) {
      if (newState.phases[issue.currentPhase]) {
        newState.phases[issue.currentPhase].status = 'pending';
        newState.phases[issue.currentPhase].error = `Watchdog: reset from ${issue.currentPhase} to ${correctPhase}`;
      }
      if (newState.phases[correctPhase]) {
        newState.phases[correctPhase].status = 'pending';
      }
    }
    newState.lastHeartbeat = new Date().toISOString();
    newState.watchdogFixedAt = new Date().toISOString();

    try {
      writeJSONAtomic(statePath, newState);
      // Verify
      const verify = readJSON(statePath, {});
      if (verify.currentPhase === correctPhase) {
        fixed++;
        ctx.writeLog(`    ${issue.site}: phase reset ${issue.currentPhase} → ${correctPhase}`);
      } else {
        errors.push(`${issue.site}: verification failed, phase still ${verify.currentPhase}`);
      }
    } catch (e) {
      errors.push(`${issue.site}: write failed — ${e.message}`);
    }
  }

  return {
    success: fixed > 0,
    fixed,
    errors,
    backupPath: issues[0] ? ctx.createBackup(issues[0].file, 'verify') : null,
  };
}

// ─── FIX 2: Cross-File Drift ────────────────────────────────────
function fixCrossFileDrift(fixAction, ctx) {
  const { issues, targetFile } = fixAction;
  let fixed = 0;
  const errors = [];

  // Separate issues by type
  const registryAdds = issues.filter(i => i.type === 'add_to_registry');
  const deployAdds = issues.filter(i => i.type === 'add_to_deploy_status');

  // Fix registry additions
  if (registryAdds.length > 0) {
    const registryPath = ctx.config._abs.registry;
    if (isFreshMtime(registryPath, 2000)) {
      errors.push('registry.json recently modified, skipping registry fix');
    } else {
      ctx.createBackup(registryPath, 'fix_cross_file_drift:registry');
      const registry = readJSON(registryPath, { sites: {}, portsInUse: [], nextAvailablePort: 3200 });

      for (const add of registryAdds) {
        const siteKey = add.siteId;
        if (!registry.sites[siteKey]) {
          registry.sites[siteKey] = {
            category: add.category,
            port: add.port,
            phase: add.phase,
            dir: add.siteDir,
            createdAt: new Date().toISOString(),
            watchdogAddedAt: new Date().toISOString(),
          };
          fixed++;
          ctx.writeLog(`    added ${siteKey} to registry (port ${add.port}, phase ${add.phase})`);
        }
      }

      try {
        writeJSONAtomic(registryPath, registry);
      } catch (e) {
        errors.push(`registry write failed — ${e.message}`);
      }
    }
  }

  // Fix deploy-status additions
  if (deployAdds.length > 0) {
    const deployPath = ctx.config._abs.deployStatus;
    if (isFreshMtime(deployPath, 2000)) {
      errors.push('deploy-status.json recently modified, skipping deploy fix');
    } else {
      ctx.createBackup(deployPath, 'fix_cross_file_drift:deploy');
      const deployStatus = readJSON(deployPath, []);

      for (const add of deployAdds) {
        const exists = (Array.isArray(deployStatus) ? deployStatus : []).some(
          d => d.siteId === add.siteId || d.siteId?.toLowerCase() === add.siteId.toLowerCase()
        );
        if (!exists) {
          const reg = add.registryEntry || {};
          const newEntry = {
            siteId: add.siteId,
            category: reg.category || 'unknown',
            buildPhase: reg.phase || 'READY_FOR_DEPLOY',
            deployConfigReady: false,
            deployPrepPassed: false,
            realityProbePassed: false,
            seoPassed: false,
            designReviewPassed: false,
            canDeploy: false,
            notes: `Auto-added by watchdog reconcile at ${new Date().toISOString()}`,
          };
          if (Array.isArray(deployStatus)) {
            deployStatus.push(newEntry);
          }
          fixed++;
          ctx.writeLog(`    added ${add.siteId} to deploy-status`);
        }
      }

      try {
        writeJSONAtomic(deployPath, deployStatus);
      } catch (e) {
        errors.push(`deploy-status write failed — ${e.message}`);
      }
    }
  }

  return {
    success: fixed > 0,
    fixed,
    errors,
    backupPath: null,
  };
}

// ─── FIX 3: Register Orphan Sites ───────────────────────────────
function fixRegisterOrphanSites(fixAction, ctx) {
  const { orphans } = fixAction;
  const registryPath = ctx.config._abs.registry;
  let fixed = 0;
  const errors = [];

  if (isFreshMtime(registryPath, 2000)) {
    return { success: false, fixed: 0, errors: ['registry.json recently modified'], backupPath: null };
  }

  ctx.createBackup(registryPath, 'register_orphan_sites');
  const registry = readJSON(registryPath, { sites: {}, portsInUse: [], nextAvailablePort: 3200 });

  // Find next available port
  const usedPorts = new Set(registry.portsInUse || []);
  let nextPort = registry.nextAvailablePort || 3200;
  while (usedPorts.has(nextPort)) nextPort++;

  for (const orphan of orphans) {
    const siteKey = orphan.siteId;
    if (!siteKey) {
      errors.push(`${orphan.name}: no siteId in build-state.json, skipping`);
      continue;
    }
    if (registry.sites[siteKey]) {
      continue; // Already registered
    }

    registry.sites[siteKey] = {
      category: orphan.state.category || 'unknown',
      port: orphan.state.port || nextPort,
      phase: orphan.state.currentPhase || 'unknown',
      dir: orphan.name,
      createdAt: orphan.state.createdAt || new Date().toISOString(),
      watchdogAddedAt: new Date().toISOString(),
    };

    if (orphan.state.port) {
      usedPorts.add(orphan.state.port);
    } else {
      usedPorts.add(nextPort);
      nextPort++;
    }
    fixed++;
    ctx.writeLog(`    registered orphan ${siteKey} → ${orphan.name} (port ${orphan.state.port || nextPort - 1})`);
  }

  registry.portsInUse = [...usedPorts];
  registry.nextAvailablePort = nextPort;

  try {
    writeJSONAtomic(registryPath, registry);
  } catch (e) {
    errors.push(`registry write failed — ${e.message}`);
    return { success: false, fixed: 0, errors, backupPath: null };
  }

  return { success: fixed > 0, fixed, errors, backupPath: null };
}

// ─── FIX 4: Backlog Lag ─────────────────────────────────────────
function fixBacklogLag(fixAction, ctx) {
  const { entries } = fixAction;
  const backlogPath = ctx.config._abs.backlog;
  let fixed = 0;
  const errors = [];

  if (isFreshMtime(backlogPath, 2000)) {
    return { success: false, fixed: 0, errors: ['backlog.json recently modified'], backupPath: null };
  }

  ctx.createBackup(backlogPath, 'fix_backlog_lag');
  const backlog = readJSON(backlogPath, { queue: [] });

  for (const entry of entries) {
    const item = (backlog.queue || []).find(q =>
      q.id === entry.siteId || q.id.toLowerCase() === entry.siteId.toLowerCase()
    );
    if (!item) {
      errors.push(`${entry.siteId}: not found in backlog queue`);
      continue;
    }
    if (item.status === 'completed') continue; // Already fixed

    item.status = entry.targetStatus; // 'completed'
    item.completedAt = new Date().toISOString();
    item.watchdogFixedAt = new Date().toISOString();
    fixed++;
    ctx.writeLog(`    ${entry.siteId}: backlog status ${entry.currentStatus} → ${entry.targetStatus}`);
  }

  try {
    writeJSONAtomic(backlogPath, backlog);
  } catch (e) {
    errors.push(`backlog write failed — ${e.message}`);
    return { success: false, fixed: 0, errors, backupPath: null };
  }

  return { success: fixed > 0, fixed, errors, backupPath: null };
}

// ─── MAIN APPLY FUNCTION ────────────────────────────────────────
export async function applyFix(cfg, fixAction, ctx) {
  ctx.config = cfg;

  switch (fixAction.type) {
    case 'fix_state_consistency':
      return fixStateConsistency(fixAction, ctx);

    case 'fix_cross_file_drift':
      return fixCrossFileDrift(fixAction, ctx);

    case 'register_orphan_sites':
      return fixRegisterOrphanSites(fixAction, ctx);

    case 'fix_backlog_lag':
      return fixBacklogLag(fixAction, ctx);

    default:
      return { success: false, fixed: 0, errors: [`unknown fix type: ${fixAction.type}`], backupPath: null };
  }
}
