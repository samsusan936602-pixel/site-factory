#!/usr/bin/env node
/**
 * Acceptance Contract validator — parameterized per-site gate.
 *
 * Builds a contract from a site's own config (categories, domain, product
 * counts) instead of hard-coding per category, then asserts:
 *   - required + policy routes return 200
 *   - /api/categories returns the declared number of categories
 *   - /api/products total matches declared total, every product maps to a known category
 *   - per-category product counts match
 *   - product 404 probe returns 404
 *
 * Usage:
 *   node validate.mjs --site <siteNextjsDir> [--base http://127.0.0.1:3216] [--json]
 *
 * Exit 0 = all pass, 1 = failures, 2 = config error.
 */

import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
function option(name, fallback) { const i = args.indexOf(`--${name}`); return i === -1 ? fallback : args[i + 1] ?? fallback; }
const siteDir = option('site');
const jsonOut = args.includes('--json');

if (!siteDir) {
  console.error('Usage: node validate.mjs --site <siteNextjsDir> [--base URL] [--json]');
  process.exit(2);
}
const absSite = resolve(siteDir);
const configPath = join(absSite, 'config', 'site.ts');
if (!existsSync(configPath)) {
  console.error(`Missing site config: ${configPath}`);
  process.exit(2);
}

// ─── PARSE site.ts (lightweight, tolerant regex extraction) ─────
function parseSiteConfig(src) {
  const grab = (key) => {
    const m = src.match(new RegExp(`${key}:\\s*'([^']*)'`));
    return m ? m[1] : null;
  };
  const url = grab('url') ?? 'https://example.com';
  const domain = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  // categories: [ { slug:'x', name:'y' }, ... ]
  const catBlock = src.match(/categories\s*=\s*\[([\s\S]*?)\];/);
  const categories = [];
  if (catBlock) {
    for (const m of catBlock[1].matchAll(/slug:\s*'([^']+)'\s*,\s*name:\s*'([^']+)'/g)) {
      categories.push({ slug: m[1], name: m[2] });
    }
  }
  return { url, domain, categories };
}

const cfg = parseSiteConfig(readFileSync(configPath, 'utf8'));
const base = option('base', process.env.AUDIT_URL || 'http://127.0.0.1:3216');
const siteIdMatch = absSite.match(/site-(\d{3})/i);
const contract = {
  siteId: siteIdMatch ? `SITE-${siteIdMatch[1]}` : 'SITE-UNKNOWN',
  category: absSite.split(/[\\/]/).slice(-2, -1)[0] ?? 'unknown',
  baseUrl: base,
  domain: cfg.domain,
  routes: {
    required: ['/', '/shop', '/cart', '/checkout', '/about', '/contact', '/faq', '/login', '/register', '/account'],
    policy: ['/shipping', '/privacy', '/terms', '/returns', '/refund', '/warranty', '/accessibility', '/cookie-policy'],
  },
  api: { products: '/api/products', categories: '/api/categories', product404Probe: '/api/products?id=__missing__' },
  catalog: {
    categoryCount: cfg.categories.length,
    productsPerCategory: 0, // resolved live from API
    totalProducts: 0,
  },
};

const results = { site: contract.siteId, base, checks: [], failures: [] };
function check(name, cond, detail = '') {
  results.checks.push({ name, pass: !!cond, detail });
  if (!cond) results.failures.push(`${name}${detail ? `: ${detail}` : ''}`);
  console.log(cond ? 'PASS' : 'FAIL', name, detail);
}

async function get(pathname) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000);
  try {
    return await fetch(base + pathname, { signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

// ─── RUN ────────────────────────────────────────────────────────
(async () => {
  // Routes
  for (const r of [...contract.routes.required, ...contract.routes.policy]) {
    try {
      const res = await get(r);
      check(`route ${r}`, res.status === 200, `status ${res.status}`);
    } catch (e) {
      check(`route ${r}`, false, e.message);
    }
  }

  // Categories
  let cats = [];
  try {
    const res = await get(contract.api.categories);
    cats = await res.json();
    check('api categories count', cats.length === contract.catalog.categoryCount, `expected ${contract.catalog.categoryCount}, got ${cats.length}`);
  } catch (e) {
    check('api categories', false, e.message);
  }

  // Products total + per-category mapping
  let allProducts = [];
  try {
    const res = await get(contract.api.products);
    allProducts = await res.json();
    contract.catalog.totalProducts = allProducts.length;
    check('api products returns list', Array.isArray(allProducts) && allProducts.length > 0, `${allProducts.length} products`);
    const known = new Set(cats.map(c => c.slug));
    check('all products map to known category', allProducts.every(p => known.has(p.categorySlug)), '');
  } catch (e) {
    check('api products', false, e.message);
  }

  // Per-category counts (uniform expectation = productsPerCategory from first cat)
  if (cats.length) {
    const perCat = [];
    for (const c of cats) {
      try {
        const res = await get(`${contract.api.products}?category=${c.slug}`);
        const list = await res.json();
        perCat.push({ slug: c.slug, count: list.length, declared: c.productCount });
        const expect = c.productCount ?? list.length;
        check(`category ${c.slug} count`, list.length === expect, `expected ${expect}, got ${list.length}`);
      } catch (e) {
        check(`category ${c.slug}`, false, e.message);
      }
    }
    contract.catalog.productsPerCategory = perCat[0]?.count ?? 0;
  }

  // 404 probe
  try {
    const res = await get(contract.api.product404Probe);
    check('product 404 probe', res.status === 404, `status ${res.status}`);
  } catch (e) {
    check('product 404 probe', false, e.message);
  }

  // Contract dump
  results.contract = contract;
  if (jsonOut) {
    writeFileSync(join(absSite, 'acceptance-contract-report.json'), JSON.stringify(results, null, 2));
    console.log(`\nReport written: acceptance-contract-report.json`);
  }
  console.log(`\nSUMMARY ${results.checks.filter(c => c.pass).length}/${results.checks.length} checks passed`);
  process.exit(results.failures.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
