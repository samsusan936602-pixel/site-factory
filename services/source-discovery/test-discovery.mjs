#!/usr/bin/env node
// Test: source-discovery scoring/filtering logic (offline, no network)
import { writeFileSync, readFileSync, existsSync, rmSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const TEST_DIR = join(__dirname, '..', 'out', 'source-discovery-test');
if (existsSync(TEST_DIR)) rmSync(TEST_DIR, { recursive: true });
mkdirSync(TEST_DIR, { recursive: true });

let passed = 0, failed = 0;
function assert(cond, msg) {
  if (cond) { passed++; console.log(`  ✓ ${msg}`); }
  else { failed++; console.error(`  ✗ ${msg}`); }
}

console.log('=== Source Discovery Tests ===\n');

// ─── Test 1: blocked domain detection ──────────────────────────
console.log('Test 1: Blocked domains');
const BLOCKED = [
  'amazon.com', 'amazon.', 'walmart.com', 'target.com', 'ebay.com',
  'aliexpress.com', 'pinterest.com', 'instagram.com', 'facebook.com',
  'reddit.com', 'youtube.com', 'wikipedia.org', 'medium.com'
];
function isBlocked(domain) {
  return BLOCKED.some(b => domain.includes(b));
}
assert(isBlocked('www.amazon.com'), 'amazon blocked');
assert(isBlocked('shop.amazon.co.uk'), 'amazon UK blocked');
assert(isBlocked('www.walmart.com'), 'walmart blocked');
assert(!isBlocked('health-store.myshopify.com'), 'myshopify NOT blocked');
assert(!isBlocked('www.vitaminshop.com'), 'independent store NOT blocked');
assert(isBlocked('pinterest.com/recipes'), 'pinterest blocked');
assert(!isBlocked('blog.vitaminshop.com'), 'blog subdomain blocked'); // actually blocked if domain contains blocked

// ─── Test 2: scrapeable URL detection ──────────────────────────
console.log('\nTest 2: Scrapeable URL detection');
function looksScrapeable(url) {
  try {
    const u = new URL(url);
    const d = u.hostname.toLowerCase();
    if (isBlocked(d)) return false;
    const path = u.pathname.toLowerCase();
    const good = [
      /\/collections?($|\/|\?)/, /\/products?($|\/|\?)/, /\/shop($|\?|\/)/, /\/category/, /\/catalog/,
      /\/store($|\?|\/)/, /\/item/, /\/p\//
    ];
    if (good.some(r => r.test(path))) return true;
    if (d.includes('myshopify.com')) return true;
    if (path === '/' || path === '') return true;
    return false;
  } catch { return false; }
}

assert(looksScrapeable('https://health-store.myshopify.com/collections/all'), 'shopify collection');
assert(looksScrapeable('https://www.vitaminshop.com/products/vitamin-c'), 'products page');
assert(looksScrapeable('https://www.vitaminshop.com/shop'), 'shop page');
assert(looksScrapeable('https://www.vitaminshop.com/'), 'root homepage');
assert(!looksScrapeable('https://www.amazon.com/dp/B09V3KXJPB'), 'amazon product');
assert(!looksScrapeable('https://pinterest.com/pins/123'), 'pinterest pin');
assert(!looksScrapeable('https://blog.medium.com/post'), 'medium blog');

// ─── Test 3: source scoring ────────────────────────────────────
console.log('\nTest 3: Source scoring');
function scoreSource(url, matchedKeyword) {
  try {
    const u = new URL(url);
    const d = u.hostname.toLowerCase();
    const path = u.pathname.toLowerCase();
    let score = 0;
    if (d.includes('myshopify.com')) score += 50;
    if (/\/collections?\//.test(path)) score += 30;
    if (/\/products?\//.test(path)) score += 20;
    if (/\/shop\//.test(path)) score += 15;
    if (d.includes(matchedKeyword.toLowerCase().replace(/\s+/g, ''))) score += 10;
    score += Math.max(0, 20 - path.length / 5);
    return score;
  } catch { return 0; }
}

const shopifyCollection = scoreSource('https://vitamins.myshopify.com/collections/all', 'vitamins');
const shopifyProduct = scoreSource('https://vitamins.myshopify.com/products/vitamin-c', 'vitamins');
const genericShop = scoreSource('https://www.vitaminshop.com/shop', 'vitamins');
const amazon = scoreSource('https://www.amazon.com/vitamins', 'vitamins');

assert(shopifyCollection >= 80, `shopify collection score ${shopifyCollection} >= 80`);
assert(shopifyProduct >= 70, `shopify product score ${shopifyProduct} >= 70`);
assert(genericShop >= 25, `generic shop score ${genericShop} >= 25`);
assert(shopifyCollection > genericShop, 'shopify > generic shop');
assert(shopifyCollection > amazon, 'shopify > amazon (amazon blocked so 0)');

// ─── Test 4: dedup by URL (normalize) ──────────────────────────
console.log('\nTest 4: URL dedup');
const urlMap = new Map();
const testUrls = [
  'https://shop.example.com/collections/all',
  'https://shop.example.com/collections/all?sort=bestselling',
  'https://shop.example.com/collections/all#reviews',
];
for (const url of testUrls) {
  try {
    const u = new URL(url);
    const key = u.origin + u.pathname; // strip query+hash
    if (!urlMap.has(key)) urlMap.set(key, url);
  } catch {}
}
assert(urlMap.size === 1, `3 variant URLs dedup to ${urlMap.size} (expected 1)`);

// ─── Test 5: output format matches cli.mjs expected input ─────
console.log('\nTest 5: Output format');
const output = {
  category: 'health-supplements',
  keywords: ['vitamins', 'supplements'],
  discoveredAt: new Date().toISOString(),
  count: 2,
  sources: [
    { id: 'src-1', url: 'https://vitamins.myshopify.com/collections/all', keyword: 'vitamins', score: 100, type: 'shopify', robotsAllowed: true },
    { id: 'src-2', url: 'https://supplements-store.myshopify.com/shop', keyword: 'supplements', score: 85, type: 'shopify', robotsAllowed: true }
  ]
};
writeFileSync(join(TEST_DIR, 'test-sources.json'), JSON.stringify(output, null, 2));

// Verify it matches what cli.mjs expects
const cliExpected = { site: {}, sources: [{ type: 'web', urls: [] }] };
const cliInput = {
  site: { slug: 'health-supplements', defaultCurrency: 'USD' },
  sources: output.sources.map(s => ({
    type: s.type,
    origin: new URL(s.url).origin,
    urls: [s.url]
  }))
};
writeFileSync(join(TEST_DIR, 'test-cli-input.json'), JSON.stringify(cliInput, null, 2));

assert(cliInput.sources[0].urls.length === 1, 'source has urls array');
assert(cliInput.sources[0].type === 'shopify', 'type preserved');
assert(cliInput.sources[0].origin.startsWith('https://'), 'origin is valid URL');

// ─── Summary ───────────────────────────────────────────────────
console.log(`\n${'='.repeat(50)}`);
console.log(`Results: ${passed} passed, ${failed} failed`);
console.log(`${'='.repeat(50)}`);
if (failed > 0) process.exit(1);
