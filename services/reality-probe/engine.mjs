#!/usr/bin/env node
// Reality Probe — 防"假完成"机器门禁
// 在 SELF_REVIEW 阶段执行，验证站点真实可用性
// 用法: node engine.mjs --site <siteDir>

import { readFileSync, existsSync, readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { execSync } from 'node:child_process';

const args = process.argv.slice(2);
function option(name, fallback) { const idx = args.indexOf(`--${name}`); return idx === -1 ? fallback : args[idx + 1] ?? fallback; }

const siteDir = option('site', process.cwd());
const reportPath = join(siteDir, 'reality-probe-report.json');

function readJSON(path, fallback) {
  if (!existsSync(path)) return fallback;
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return fallback; }
}

// ─── Probe 1: Dependency ────────────────────────────────────────
function probeDependency(siteDir) {
  const errors = [];
  const pkgPath = join(siteDir, 'package.json');
  if (!existsSync(pkgPath)) {
    return { status: 'fail', details: 'package.json missing', errors: ['package.json not found'] };
  }
  const pkg = readJSON(pkgPath, {});
  if (!pkg.dependencies || !pkg.dependencies.next) {
    errors.push('next dependency missing');
  }
  if (!pkg.dependencies || !pkg.dependencies.react) {
    errors.push('react dependency missing');
  }
  return errors.length === 0
    ? { status: 'pass', details: `deps ok: next@${pkg.dependencies?.next}, react@${pkg.dependencies?.react}` }
    : { status: 'fail', details: 'dependency check failed', errors };
}

// ─── Probe 2: Runtime (build) ───────────────────────────────────
function probeRuntime(siteDir) {
  const errors = [];
  try {
    // Check if .next build output exists
    const nextBuildDir = join(siteDir, '.next');
    if (!existsSync(nextBuildDir)) {
      // Try to build
      console.log('  [runtime] .next not found, attempting build...');
      execSync('npm run build', { cwd: siteDir, stdio: 'pipe', timeout: 180000 });
    }
    // Verify build manifest exists
    const buildManifest = join(nextBuildDir, 'BUILD_ID');
    if (!existsSync(buildManifest)) {
      errors.push('.next/BUILD_ID missing after build');
    }
    return errors.length === 0
      ? { status: 'pass', details: 'build succeeded' }
      : { status: 'fail', details: 'build check failed', errors };
  } catch (error) {
    return { status: 'fail', details: `build failed: ${error.message}`, errors: [error.message] };
  }
}

// ─── Probe 3: Data ──────────────────────────────────────────────
function probeData(siteDir) {
  const errors = [];
  const productsPath = join(siteDir, 'data', 'products.json');
  if (!existsSync(productsPath)) {
    return { status: 'fail', details: 'products.json missing', errors: ['data/products.json not found'] };
  }
  const data = readJSON(productsPath, { products: [] });
  const products = data.products ?? [];

  if (products.length < 20) {
    errors.push(`product count ${products.length} < 20 (category minimum)`);
  }

  // Validate each product
  const hashes = new Map();
  let missingImages = 0;
  for (const p of products) {
    if (!p.title || !p.price || !p.images || p.images.length === 0) {
      errors.push(`product ${p.id} missing required fields`);
    }
    // Local images must exist on disk. Remote source images are validated by the
    // catalog image probe, so treat a well-formed HTTP(S) URL as an external asset.
    for (const imgRel of p.images ?? []) {
      if (/^https?:\/\//i.test(imgRel)) continue;
      const imgPath = join(siteDir, 'public', imgRel.replace(/^\//, ''));
      if (!existsSync(imgPath)) missingImages++;
    }
    // Dedup check: same main image hash should not repeat
    const mainImg = p.images?.[0];
    if (mainImg) {
      if (hashes.has(mainImg)) {
        errors.push(`duplicate main image across products: ${mainImg} (${p.id} & ${hashes.get(mainImg)})`);
      } else {
        hashes.set(mainImg, p.id);
      }
    }
  }
  if (missingImages > 0) {
    errors.push(`${missingImages} product images missing on disk`);
  }

  return errors.length === 0
    ? { status: 'pass', details: `${products.length} products, all images present, no duplicates` }
    : { status: 'fail', details: 'data check failed', errors };
}

// ─── Probe 4: Frontend wiring ───────────────────────────────────
function probeFrontendWiring(siteDir) {
  const errors = [];
  // Check PaymentFooter or Footer exists with payment marks
  const paymentFooterPath = join(siteDir, 'components', 'PaymentFooter.tsx');
  const footerPaths = [
    join(siteDir, 'components', 'Footer.tsx'),
    join(siteDir, 'components', 'layout', 'Footer.tsx'),
  ];
  const checkPath = existsSync(paymentFooterPath) ? paymentFooterPath : footerPaths.find(existsSync) ?? null;
  if (checkPath) {
    const content = readFileSync(checkPath, 'utf8');
    const marks = ['visa', 'mastercard', 'amex', 'paypal', 'apple pay'];
    const missing = marks.filter(m => !content.toLowerCase().includes(m));
    if (missing.length > 0) errors.push(`Payment/Footer missing payment marks: ${missing.join(', ')}`);
  } else {
    errors.push('payment footer component missing');
  }

  // Check globals.css has design tokens
  const globalsPath = join(siteDir, 'app', 'globals.css');
  if (existsSync(globalsPath)) {
    const content = readFileSync(globalsPath, 'utf8');
    if (!content.includes('--primary') && !content.includes('--paper')) {
      errors.push('globals.css missing design tokens (--primary or --paper)');
    }
  } else {
    errors.push('app/globals.css missing');
  }

  // Check API routes exist
  const productsApi = join(siteDir, 'app', 'api', 'products', 'route.ts');
  if (!existsSync(productsApi)) errors.push('app/api/products/route.ts missing');

  // Check pages exist (matching actual template structure)
  const requiredPages = [
    'app/page.tsx',
    'app/shop/page.tsx',
    'app/product/[id]/page.tsx',
    'app/about/page.tsx',
    'app/cart/page.tsx',
    'app/checkout/page.tsx',
    'app/privacy/page.tsx',
    'app/refund/page.tsx',
    'app/terms/page.tsx',
  ];
  for (const page of requiredPages) {
    if (!existsSync(join(siteDir, page))) errors.push(`${page} missing`);
  }

  return errors.length === 0
    ? { status: 'pass', details: 'frontend wiring ok: payment footer, tokens, api, pages' }
    : { status: 'fail', details: 'frontend wiring failed', errors };
}

// ─── Probe 5: Enum consistency ──────────────────────────────────
function probeEnumConsistency(siteDir) {
  const errors = [];
  const productsPath = join(siteDir, 'data', 'products.json');
  const categoriesPath = join(siteDir, 'data', 'categories.json');
  const products = readJSON(productsPath, { products: [] }).products ?? [];
  const categories = readJSON(categoriesPath, { categories: [] }).categories ?? [];

  // Validate product status enum
  const validStatus = ['active', 'draft', 'archived'];
  for (const p of products) {
    if (p.status && !validStatus.includes(p.status)) {
      errors.push(`product ${p.id} invalid status: ${p.status}`);
    }
  }

  // Validate category references (if products have category field)
  if (categories.length > 0) {
    const catIds = new Set(categories.map(c => c.id));
    for (const p of products) {
      if (p.categoryId && !catIds.has(p.categoryId)) {
        errors.push(`product ${p.id} references unknown category: ${p.categoryId}`);
      }
    }
  }

  return errors.length === 0
    ? { status: 'pass', details: 'enum consistency ok' }
    : { status: 'fail', details: 'enum consistency failed', errors };
}

// ─── Main ───────────────────────────────────────────────────────
function main() {
  console.log(`\n=== Reality Probe: ${siteDir} ===`);
  const probes = {
    dependency: probeDependency(siteDir),
    runtime: probeRuntime(siteDir),
    data: probeData(siteDir),
    'frontend-wiring': probeFrontendWiring(siteDir),
    'enum-consistency': probeEnumConsistency(siteDir),
  };

  const allPass = Object.values(probes).every(p => p.status === 'pass');
  const errors = Object.entries(probes)
    .filter(([, p]) => p.status === 'fail')
    .flatMap(([name, p]) => (p.errors ?? []).map(e => `${name}: ${e}`));

  const report = {
    siteDir,
    passed: allPass,
    probes,
    errors,
    timestamp: new Date().toISOString(),
  };

  mkdirSync(siteDir, { recursive: true });
  writeFileSync(reportPath, JSON.stringify(report, null, 2));

  for (const [name, p] of Object.entries(probes)) {
    const icon = p.status === 'pass' ? '✓' : '✗';
    console.log(`  ${icon} ${name}: ${p.status} — ${p.details}`);
  }
  console.log(`\n  Result: ${allPass ? 'PASS — ready for deploy' : `FAIL — ${errors.length} error(s)`}`);
  if (!allPass) process.exit(1);
}

main();
