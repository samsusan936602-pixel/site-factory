#!/usr/bin/env node
// Deploy Script — AWS Amplify部署
// 用法: node deploy.mjs --site <siteDir> --config <deploy-config.json>

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { execSync } from 'node:child_process';

const args = process.argv.slice(2);
function option(name, fallback) { const idx = args.indexOf(`--${name}`); return idx === -1 ? fallback : args[idx + 1] ?? fallback; }

const siteDir = resolve(option('site', process.cwd()));
const configPath = resolve(option('config', join(siteDir, 'deploy-config.json')));

function readJSON(path, fallback) {
  if (!existsSync(path)) return fallback;
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return fallback; }
}

function main() {
  console.log(`\n=== AWS Amplify Deploy: ${siteDir} ===`);
  if (!existsSync(configPath)) { console.error(`  [ERROR] Config file not found: ${configPath}`); process.exit(1); }
  const config = readJSON(configPath, {});
  const nextjsDir = join(siteDir, 'nextjs');
  if (!existsSync(nextjsDir)) { console.error(`  [ERROR] Next.js directory not found: ${nextjsDir}`); process.exit(1); }

  console.log('  [1/5] Configuring AWS credentials...');
  try {
    execSync(`aws configure set aws_access_key_id "${config.aws.accessKeyId}"`, { stdio: 'pipe' });
    execSync(`aws configure set aws_secret_access_key "${config.aws.secretAccessKey}"`, { stdio: 'pipe' });
    execSync(`aws configure set region "${config.aws.region}"`, { stdio: 'pipe' });
    console.log('  [OK] AWS credentials configured');
  } catch (e) { console.error(`  [FAIL] AWS CLI not found: ${e.message}`); process.exit(1); }

  console.log('  [2/5] Generating amplify.yml...');
  const amplifyYml = `version: 1\nfrontend:\n  phases:\n    preBuild:\n      commands:\n        - npm ci --legacy-peer-deps\n    build:\n      commands:\n        - npm run build\n  artifacts:\n    baseDirectory: .next\n    files:\n      - '**/*'\n  cache:\n    paths:\n      - node_modules/**/*\n      - .next/cache/**/*\n`;
  writeFileSync(join(nextjsDir, 'amplify.yml'), amplifyYml);
  console.log('  [OK] amplify.yml generated');

  console.log('  [3/5] Generating environment variables...');
  const envContent = `NEXT_PUBLIC_SITE_NAME=${config.company.name}\nNEXT_PUBLIC_STRIPE_PUBLIC_KEY=${config.payment.stripePublicKey || ''}\nSTRIPE_SECRET_KEY=${config.payment.stripeSecretKey || ''}\nNEXT_PUBLIC_PAYPAL_CLIENT_ID=${config.payment.paypalClientId || ''}\nNEXT_PUBLIC_GA_ID=${config.analytics?.googleAnalyticsId || ''}\nNEXT_PUBLIC_SITE_URL=https://${config.domain.name}\n`;
  writeFileSync(join(nextjsDir, '.env.production'), envContent);
  console.log('  [OK] .env.production generated');

  console.log('  [4/5] Preparing Git repository...');
  try {
    if (!existsSync(join(nextjsDir, '.git'))) {
      execSync('git init', { cwd: nextjsDir, stdio: 'pipe' });
      execSync('git add -A', { cwd: nextjsDir, stdio: 'pipe' });
      execSync('git commit -m "Initial commit for deployment"', { cwd: nextjsDir, stdio: 'pipe' });
      console.log('  [OK] Git repository initialized');
    } else { console.log('  [OK] Git repository already exists'); }
  } catch (e) { console.log(`  [WARN] Git setup: ${e.message}`); }

  console.log('  [5/5] Deploy instructions:');
  console.log('  1. Push code to GitHub/GitLab/Bitbucket');
  console.log('  2. Open AWS Amplify Console: https://console.aws.amazon.com/amplify/');
  console.log('  3. Click "Host web app"');
  console.log('  4. Connect your Git repository');
  console.log('  5. Amplify will auto-detect Next.js settings');
  console.log('  6. Add environment variables in build settings');
  console.log('  7. Click "Save and deploy"');

  const instructions = { siteDir, nextjsDir, configPath, domain: config.domain.name, awsRegion: config.aws.region, steps: ['Push to Git','Open Amplify Console','Connect repo','Configure build','Add env vars','Deploy','Configure domain'], environmentVariables: { NEXT_PUBLIC_SITE_NAME: config.company.name, NEXT_PUBLIC_STRIPE_PUBLIC_KEY: config.payment.stripePublicKey || '', STRIPE_SECRET_KEY: config.payment.stripeSecretKey || '', NEXT_PUBLIC_SITE_URL: `https://${config.domain.name}` }, timestamp: new Date().toISOString() };
  writeFileSync(join(siteDir, 'deploy-instructions.json'), JSON.stringify(instructions, null, 2));
  console.log('\n  Result: Deploy prep complete — follow instructions above');
}

main();
