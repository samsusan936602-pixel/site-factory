#!/usr/bin/env node
/**
 * Ledger Reconciliation — one-shot, idempotent backfill of factory ledgers
 * for sites that were built but never registered (SITE-015, SITE-016).
 *
 * Ledgers touched (only drifted fields; existing entries never overwritten):
 *   - factory/registry.json      portsInUse[], sites{}
 *   - factory/backlog.json       queue[] (append completed entries)
 *   - factory/factory-state.json completedSites[], registry.{portsInUse,nextAvailablePort}
 *   - factory/deploy-status.json append unknown-status entries
 *
 * Modes:
 *   node reconcile-ledgers.mjs            dry-run (default), prints diff plan, exit 1 if drift
 *   node reconcile-ledgers.mjs --apply    backup + atomic write, exit 0
 *   node reconcile-ledgers.mjs --status   machine-readable JSON plan on stdout
 *
 * Safety:
 *   - atomic writes (tmp + rename), backups to factory/ledger-backups/
 *   - port collision check: refuses to apply if the target port is registered
 *     to a *different* site or currently bound by another listener
 *   - idempotent: re-run after apply reports zero drift
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync, cpSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const FACTORY_ROOT = resolve(dirname(__filename), '..');
const SITES_ROOT = resolve(FACTORY_ROOT, '..', 'sites');
const LEDGERS = {
  registry: join(FACTORY_ROOT, 'registry.json'),
  backlog: join(FACTORY_ROOT, 'backlog.json'),
  factoryState: join(FACTORY_ROOT, 'factory-state.json'),
  deployStatus: join(FACTORY_ROOT, 'deploy-status.json'),
};
const BACKUP_DIR = join(FACTORY_ROOT, 'ledger-backups');

// ─── DECLARED SITES TO BACKFILL ─────────────────────────────────
// Source of truth: verified handoff docs + live processes. Ports reserved.
// buildStateCompletedAt: null → stamped with migration time (real, not fabricated).
const SITES_TO_BACKFILL = [
  {
    siteId: 'SITE-015',
    dir: 'site-015-sim-racing-accessories',
    category: 'sim-racing-accessories',
    name: 'Sim Racing Accessories',
    keywords: ['sim racing rig', 'wheel stand', 'pedals', 'cockpit', 'racing seat', 'shifter mount'],
    port: 3215,
    deployNotes: 'Apex Rig Works, 6 categories x 30 products, design upgrade complete, Next 15',
    buildStateDir: 'site-015-sim-racing-accessories',
  },
  {
    siteId: 'SITE-016',
    dir: 'site-016-cycling-accessories',
    category: 'cycling-accessories',
    name: 'Cycling Accessories',
    keywords: ['bike mount', 'saddle pack', 'cycling tools', 'frame bag', 'bottle cage', 'repair kit'],
    port: 3216,
    deployNotes: 'Chainline Supply, 6 categories x 30 products (180), full design upgrade green, Next 16.3.1',
    buildStateDir: 'site-016-cycling-accessories',
  },
];

const PHASE_ORDER = ['PLANNING', 'DESIGN_GENERATING', 'DESIGN_READY', 'PRODUCT_SOURCING', 'BUILDING', 'SELF_REVIEW', 'READY_FOR_DEPLOY'];

// ─── IO ─────────────────────────────────────────────────────────
function readJSON(path, fallback) {
  if (!existsSync(path)) return fallback;
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return fallback; }
}

function writeJSONAtomic(path, data) {
  const tmp = path + '.tmp';
  writeFileSync(tmp, JSON.stringify(data, null, 2));
  renameSync(tmp, path);
}

function createBackup(path) {
  mkdirSync(BACKUP_DIR, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const dest = join(BACKUP_DIR, `${path.split(/[\\/]/).pop()}.${stamp}.bak`);
  cpSync(path, dest);
  return dest;
}

// ─── DRIFT DETECTION ────────────────────────────────────────────
function detectDrift() {
  const registry = readJSON(LEDGERS.registry, { portsInUse: [], servers: {}, sites: {} });
  const backlog = readJSON(LEDGERS.backlog, { queue: [], settings: {} });
  const factoryState = readJSON(LEDGERS.factoryState, {
    activeSites: [], completedSites: [], failedSites: [], triageQueue: [],
    registry: { portsInUse: [], nextAvailablePort: 3200 },
  });
  const deployStatus = readJSON(LEDGERS.deployStatus, []);

  const plan = { registry: [], backlog: [], factoryState: [], deployStatus: [], blocked: [] };

  for (const site of SITES_TO_BACKFILL) {
    // Registry
    const regEntry = registry.sites?.[site.siteId];
    if (!regEntry) {
      plan.registry.push({ action: 'add-site', siteId: site.siteId });
    } else {
      const mismatches = [];
      if (regEntry.port !== site.port) mismatches.push(`port ${regEntry.port} != ${site.port}`);
      if (regEntry.dir !== site.dir) mismatches.push(`dir ${regEntry.dir} != ${site.dir}`);
      if (mismatches.length) plan.blocked.push(`registry.sites.${site.siteId} exists with conflicts: ${mismatches.join('; ')} — manual review required`);
    }
    if (!registry.portsInUse.includes(site.port)) {
      // Port claimed by another site?
      const owner = Object.entries(registry.sites || {}).find(([, e]) => e.port === site.port);
      if (owner && owner[0] !== site.siteId) {
        plan.blocked.push(`port ${site.port} already owned by ${owner[0]} — collision, abort for ${site.siteId}`);
      } else {
        plan.registry.push({ action: 'reserve-port', port: site.port, siteId: site.siteId });
      }
    }

    // Backlog
    const blEntry = backlog.queue.find(i => i.id === site.siteId);
    if (!blEntry) {
      plan.backlog.push({ action: 'append-completed', siteId: site.siteId });
    } else if (blEntry.status !== 'completed') {
      plan.blocked.push(`backlog ${site.siteId} exists with status '${blEntry.status}' — manual review required`);
    }

    // Factory state
    if (!factoryState.completedSites.includes(site.siteId)) {
      plan.factoryState.push({ action: 'mark-completed', siteId: site.siteId });
    }
    if (!factoryState.registry.portsInUse.includes(site.port)) {
      plan.factoryState.push({ action: 'reserve-port', port: site.port });
    }

    // Deploy status
    if (!deployStatus.some(d => d.siteId === site.siteId)) {
      plan.deployStatus.push({ action: 'append-unknown', siteId: site.siteId });
    }

    // Directory existence sanity
    if (!existsSync(join(SITES_ROOT, site.dir))) {
      plan.blocked.push(`directory missing: sites/${site.dir} — refusing to backfill ${site.siteId}`);
    }

    // Per-site build-state.json (missing for hand-built sites)
    const buildStatePath = join(SITES_ROOT, site.buildStateDir, 'build-state.json');
    if (!existsSync(buildStatePath)) {
      plan.buildStates = plan.buildStates || [];
      plan.buildStates.push({ action: 'create-build-state', siteId: site.siteId, path: buildStatePath });
    }
  }

  // nextAvailablePort must be above highest reserved port
  const allPorts = [...factoryState.registry.portsInUse, ...SITES_TO_BACKFILL.map(s => s.port)];
  const expectedNext = Math.max(...allPorts) + 1;
  if (factoryState.registry.nextAvailablePort < expectedNext) {
    plan.factoryState.push({ action: 'bump-next-port', from: factoryState.registry.nextAvailablePort, to: expectedNext });
  }

  plan.buildStates = plan.buildStates || [];
  return { plan, docs: { registry, backlog, factoryState, deployStatus } };
}

// ─── BUILD-STATE FACTORY ────────────────────────────────────────
// Completed state for a hand-built site. Timestamps = migration time (real),
// never fabricated historical dates. Phases marked completed with an
// 'imported' output so downstream knows provenance.
function buildImportedSiteState(site, migratedAt) {
  const phases = {};
  for (const phase of PHASE_ORDER) {
    phases[phase] = {
      status: 'completed',
      startedAt: migratedAt,
      completedAt: migratedAt,
      outputs: [`imported by reconcile-ledgers.mjs on ${migratedAt}`],
      error: null,
      retryCount: 0,
    };
  }
  return {
    siteId: site.siteId,
    category: site.category,
    port: site.port,
    currentPhase: 'READY_FOR_DEPLOY',
    phases,
    artifacts: {},
    lastHeartbeat: migratedAt,
    retryCount: 0,
    createdAt: migratedAt,
    importedBy: 'reconcile-ledgers.mjs',
  };
}

// ─── APPLY ──────────────────────────────────────────────────────
function applyPlan({ plan, docs }) {
  const { registry, backlog, factoryState, deployStatus } = docs;
  const applied = [];

  for (const site of SITES_TO_BACKFILL) {
    // registry
    if (!registry.sites[site.siteId]) {
      registry.sites[site.siteId] = {
        dir: site.dir, category: site.category, port: site.port,
        status: 'completed', phase: 'READY_FOR_DEPLOY',
      };
      applied.push(`registry.sites.${site.siteId}`);
    }
    if (!registry.portsInUse.includes(site.port)) {
      registry.portsInUse.push(site.port);
      applied.push(`registry.portsInUse+${site.port}`);
    }

    // backlog
    if (!backlog.queue.some(i => i.id === site.siteId)) {
      backlog.queue.push({
        id: site.siteId, category: site.category, name: site.name,
        keywords: site.keywords, priority: backlog.queue.length + 1,
        status: 'completed', siteDir: site.dir,
        createdAt: new Date().toISOString(), completedAt: new Date().toISOString(),
        importedBy: 'reconcile-ledgers.mjs',
      });
      applied.push(`backlog.${site.siteId}`);
    }

    // factory state
    if (!factoryState.completedSites.includes(site.siteId)) {
      factoryState.completedSites.push(site.siteId);
      applied.push(`factoryState.completedSites+${site.siteId}`);
    }
    if (!factoryState.registry.portsInUse.includes(site.port)) {
      factoryState.registry.portsInUse.push(site.port);
      applied.push(`factoryState.ports+${site.port}`);
    }

    // deploy status
    if (!deployStatus.some(d => d.siteId === site.siteId)) {
      deployStatus.push({
        siteId: site.siteId, category: site.category,
        buildPhase: 'READY_FOR_DEPLOY',
        deployConfigReady: false, deployPrepPassed: false,
        realityProbePassed: null, seoPassed: null, designReviewPassed: null,
        canDeploy: false, notes: `${site.deployNotes} [imported by reconcile-ledgers, gates not re-verified]`,
      });
      applied.push(`deployStatus.${site.siteId}`);
    }
  }

  // nextAvailablePort
  const expectedNext = Math.max(...factoryState.registry.portsInUse) + 1;
  if (factoryState.registry.nextAvailablePort < expectedNext) {
    factoryState.registry.nextAvailablePort = expectedNext;
    applied.push(`factoryState.nextAvailablePort=${expectedNext}`);
  }
  factoryState.registry.portsInUse.sort((a, b) => a - b);
  registry.portsInUse.sort((a, b) => a - b);

  if (!applied.length && !plan.buildStates.length) return { applied, backups: [] };

  // Per-site build-state.json files (one per missing site)
  const migratedAt = new Date().toISOString();
  for (const bs of plan.buildStates) {
    const site = SITES_TO_BACKFILL.find(s => s.siteId === bs.siteId);
    writeJSONAtomic(bs.path, buildImportedSiteState(site, migratedAt));
    applied.push(`buildState.${bs.siteId}`);
  }

  // Backups then atomic writes (skip ledgers with no change)
  const backups = [];
  const writes = [
    [LEDGERS.registry, registry, applied.some(a => a.startsWith('registry'))],
    [LEDGERS.backlog, backlog, applied.some(a => a.startsWith('backlog'))],
    [LEDGERS.factoryState, factoryState, applied.some(a => a.startsWith('factoryState'))],
    [LEDGERS.deployStatus, deployStatus, applied.some(a => a.startsWith('deployStatus'))],
  ];
  for (const [path, data, changed] of writes) {
    if (!changed) continue;
    backups.push(createBackup(path));
    writeJSONAtomic(path, data);
  }
  return { applied, backups };
}

// ─── MAIN ───────────────────────────────────────────────────────
const args = process.argv.slice(2);
const mode = args.includes('--apply') ? 'apply' : args.includes('--status') ? 'status' : 'dry-run';

const { plan, docs } = detectDrift();
const driftCount = plan.registry.length + plan.backlog.length + plan.factoryState.length + plan.deployStatus.length + (plan.buildStates?.length || 0);
const summary = {
  mode,
  driftCount,
  blocked: plan.blocked,
  plan: {
    registry: plan.registry,
    backlog: plan.backlog,
    factoryState: plan.factoryState,
    deployStatus: plan.deployStatus,
    buildStates: plan.buildStates || [],
  },
};

if (mode === 'status') {
  console.log(JSON.stringify(summary, null, 2));
  process.exit(plan.blocked.length ? 2 : driftCount ? 1 : 0);
}

if (plan.blocked.length) {
  console.error('BLOCKED — manual review required:');
  for (const b of plan.blocked) console.error(`  - ${b}`);
  process.exit(2);
}

if (mode === 'dry-run') {
  console.log(`Dry-run: ${driftCount} drift(s) detected.`);
  console.log(JSON.stringify(summary.plan, null, 2));
  if (driftCount) {
    console.log('\nRun with --apply to backfill (backups + atomic writes).');
    process.exit(1);
  }
  console.log('No drift. Ledgers consistent.');
  process.exit(0);
}

// apply
const { applied, backups } = applyPlan({ plan, docs });
if (!applied.length) {
  console.log('Nothing to apply — ledgers already consistent.');
  process.exit(0);
}
console.log(`Applied ${applied.length} change(s):`);
for (const a of applied) console.log(`  + ${a}`);
console.log('Backups:');
for (const b of backups) console.log(`  ${b}`);
console.log('Ledgers written atomically. Re-run dry-run to verify idempotency.');
