#!/usr/bin/env node
// Deploy Prep Agent — 部署配置验证和准备
// 用法: node validate.mjs --site <siteDir> --config <deploy-config.json>

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
function option(name, fallback) { const idx = args.indexOf(`--${name}`); return idx === -1 ? fallback : args[idx + 1] ?? fallback; }

const siteDir = resolve(option('site', process.cwd()));
const configPath = resolve(option('config', join(siteDir, 'deploy-config.json')));

function readJSON(path, fallback) {
  if (!existsSync(path)) return fallback;
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return fallback; }
}

function validateConfig(config) {
  const errors = []; const warnings = [];
  if (!config.company?.name) errors.push('company.name is required');
  if (!config.company?.address) errors.push('company.address is required');
  if (!config.company?.city) errors.push('company.city is required');
  if (!config.company?.state) errors.push('company.state is required');
  if (!config.company?.zip) errors.push('company.zip is required');
  if (!config.company?.email) errors.push('company.email is required');
  if (!config.company?.phone) errors.push('company.phone is required');
  if (!config.aws?.accessKeyId || config.aws.accessKeyId === 'AWS_ACCESS_KEY_ID') errors.push('aws.accessKeyId is required (not placeholder)');
  if (!config.aws?.secretAccessKey || config.aws.secretAccessKey === 'AWS_SECRET_ACCESS_KEY') errors.push('aws.secretAccessKey is required (not placeholder)');
  if (!config.aws?.region) errors.push('aws.region is required');
  if (!config.domain?.name || config.domain.name === 'example.com') warnings.push('domain.name is placeholder — will use Amplify default domain');
  if (!config.payment?.stripePublicKey || config.payment.stripePublicKey.includes('XXX')) warnings.push('payment.stripePublicKey is placeholder — checkout will be in test mode');
  if (!config.payment?.stripeSecretKey || config.payment.stripeSecretKey.includes('XXX')) warnings.push('payment.stripeSecretKey is placeholder — checkout will be in test mode');
  return { errors, warnings };
}

function checkSiteReadiness(siteDir) {
  const checks = [];
  const buildStatePath = join(siteDir, 'build-state.json');
  const buildState = readJSON(buildStatePath, null);
  if (!buildState) { checks.push({ check: 'build-state', status: 'fail', detail: 'no build-state.json found' }); }
  else if (buildState.currentPhase !== 'READY_FOR_DEPLOY') { checks.push({ check: 'build-state', status: 'fail', detail: `current phase: ${buildState.currentPhase} (need READY_FOR_DEPLOY)` }); }
  else { checks.push({ check: 'build-state', status: 'pass', detail: 'site is READY_FOR_DEPLOY' }); }
  const nextDir = join(siteDir, 'nextjs', '.next');
  if (!existsSync(nextDir)) { checks.push({ check: 'next-build', status: 'fail', detail: '.next/ not found — run npm run build first' }); }
  else { checks.push({ check: 'next-build', status: 'pass', detail: '.next/ exists' }); }
  const pkgPath = join(siteDir, 'nextjs', 'package.json');
  if (!existsSync(pkgPath)) { checks.push({ check: 'package-json', status: 'fail', detail: 'package.json not found' }); }
  else { checks.push({ check: 'package-json', status: 'pass', detail: 'package.json exists' }); }
  const productsPath = join(siteDir, 'nextjs', 'data', 'products.json');
  const tsProductsPath = join(siteDir, 'nextjs', 'lib', 'data', 'products.ts');
  if (!existsSync(productsPath) && !existsSync(tsProductsPath)) { checks.push({ check: 'products', status: 'fail', detail: 'no products file found' }); }
  else { checks.push({ check: 'products', status: 'pass', detail: 'products file exists' }); }
  return checks;
}

function main() {
  console.log(`\n=== Deploy Prep: ${siteDir} ===`);
  if (!existsSync(configPath)) { console.log(`  [ERROR] Config file not found: ${configPath}`); console.log(`  Copy deploy-config.example.json to deploy-config.json and fill in your details.`); process.exit(1); }
  const config = readJSON(configPath, {});
  const { errors, warnings } = validateConfig(config);
  console.log('\n  --- Config Validation ---');
  if (errors.length > 0) { for (const e of errors) console.log(`  [FAIL] ${e}`); }
  if (warnings.length > 0) { for (const w of warnings) console.log(`  [WARN] ${w}`); }
  if (errors.length === 0 && warnings.length === 0) { console.log('  [PASS] All config fields valid'); }
  console.log('\n  --- Site Readiness ---');
  const checks = checkSiteReadiness(siteDir);
  for (const c of checks) { const icon = c.status === 'pass' ? 'PASS' : c.status === 'warn' ? 'WARN' : 'FAIL'; console.log(`  [${icon}] ${c.check}: ${c.detail}`); }
  const allPass = errors.length === 0 && checks.every(c => c.status === 'pass');
  const report = { siteDir, configPath, configValid: errors.length === 0, configErrors: errors, configWarnings: warnings, siteChecks: checks, ready: allPass, timestamp: new Date().toISOString() };
  writeFileSync(join(siteDir, 'deploy-prep-report.json'), JSON.stringify(report, null, 2));
  console.log(`\n  Result: ${allPass ? 'READY — site can be deployed' : 'NOT READY — fix issues above'}`);
  if (!allPass) process.exit(1);
}

main();
