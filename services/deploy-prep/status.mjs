#!/usr/bin/env node
// Deploy Status Tracker
// 用法: node status.mjs --site <siteDir> | --all

import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
function option(name, fallback) { const idx = args.indexOf(`--${name}`); return idx === -1 ? fallback : args[idx + 1] ?? fallback; }

const siteDir = option('site', null);
const showAll = args.includes('--all');
const sitesRoot = resolve('D:\\site-factory\\sites');

function readJSON(path, fallback) {
  if (!existsSync(path)) return fallback;
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return fallback; }
}

function getSiteStatus(dir) {
  const buildState = readJSON(join(dir, 'build-state.json'), null);
  const deployConfig = existsSync(join(dir, 'deploy-config.json'));
  const deployPrep = readJSON(join(dir, 'deploy-prep-report.json'), null);
  const realityProbe = readJSON(join(dir, 'reality-probe-report.json'), null);
  const seoReport = readJSON(join(dir, 'seo-report.json'), null);
  const designReview = readJSON(join(dir, 'design-review-report.json'), null);
  return {
    siteId: buildState?.siteId || 'unknown',
    category: buildState?.category || 'unknown',
    buildPhase: buildState?.currentPhase || 'unknown',
    deployConfigReady: deployConfig,
    deployPrepPassed: deployPrep?.ready || false,
    realityProbePassed: realityProbe?.passed || false,
    seoPassed: seoReport?.passed || false,
    designReviewPassed: designReview?.passed || false,
    canDeploy: deployPrep?.ready || false,
  };
}

function main() {
  if (showAll) {
    const dirs = existsSync(sitesRoot) ? readdirSync(sitesRoot).filter(d => existsSync(join(sitesRoot, d, 'build-state.json'))) : [];
    console.log('\n=== Site Factory — All Sites Status ===\n');
    const statuses = [];
    for (const dir of dirs) {
      const status = getSiteStatus(join(sitesRoot, dir));
      statuses.push(status);
      const icon = status.canDeploy ? 'READY' : 'WIP';
      console.log(`  [${icon}] ${status.siteId} (${status.category})`);
      console.log(`    Phase: ${status.buildPhase}`);
      console.log(`    Reality Probe: ${status.realityProbePassed ? 'PASS' : 'N/A'} | SEO: ${status.seoPassed ? 'PASS' : 'N/A'} | Design: ${status.designReviewPassed ? 'PASS' : 'N/A'}`);
      console.log(`    Deploy Config: ${status.deployConfigReady ? 'YES' : 'NO'}`);
      console.log('');
    }
    writeFileSync(join(sitesRoot, '..', 'factory', 'deploy-status.json'), JSON.stringify(statuses, null, 2));
    console.log(`  Total: ${statuses.length} sites | Ready: ${statuses.filter(s => s.canDeploy).length} | WIP: ${statuses.filter(s => !s.canDeploy).length}`);
  } else if (siteDir) {
    const status = getSiteStatus(resolve(siteDir));
    console.log('\n=== Site Status ===\n');
    console.log(JSON.stringify(status, null, 2));
  } else { console.log('Usage: node status.mjs --site <siteDir> | --all'); }
}

main();
