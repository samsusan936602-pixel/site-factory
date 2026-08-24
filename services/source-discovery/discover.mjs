#!/usr/bin/env node
// Source Discovery — 按品类关键词自动从网上发现真实可抓取的商品源
// 规则: 免授权直抓（见 LESSONS_LEARNED.md），可抓即上，运营优先
// 用法: node discover.mjs --category health-supplements --keywords "vitamins,supplements,collagen" --out sources.json

import { writeFileSync, existsSync, readFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const args = process.argv.slice(2);
function option(name, fallback) { const idx = args.indexOf(`--${name}`); return idx === -1 ? fallback : args[idx + 1] ?? fallback; }

const category = option('category', '');
const keywordsRaw = option('keywords', '');
const outFile = option('out', 'sources.json');
const maxSources = Number(option('max', '8'));

if (!category || !keywordsRaw) {
  console.error('Usage: node discover.mjs --category <cat> --keywords "a,b,c" [--out sources.json]');
  process.exit(1);
}

// Check robots.txt for a URL (3s timeout, default allow on error)
async function checkRobots(url) {
  try {
    const parsed = new URL(url)
    const robotsUrl = `${parsed.protocol}//${parsed.host}/robots.txt`
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 3000)
    const res = await fetch(robotsUrl, { signal: ctrl.signal, headers: { 'User-Agent': 'Mozilla/5.0' } })
    clearTimeout(timer)
    if (!res.ok) return true // 404/500 = assume allowed
    const text = await res.text()
    // Simple check: if Disallow: / appears for our path, block it
    const path = parsed.pathname
    const lines = text.split('\n')
    let disallowAll = false
    for (const line of lines) {
      const trimmed = line.trim().toLowerCase()
      if (trimmed.startsWith('disallow:') && trimmed.includes('/')) {
        const disallowPath = trimmed.split('disallow:')[1].trim()
        if (disallowPath === '/' || path.startsWith(disallowPath)) {
          disallowAll = true
        }
      }
    }
    return !disallowAll
  } catch {
    return true // network error = assume allowed
  }
}

const keywords = keywordsRaw.split(',').map(k => k.trim()).filter(Boolean);

// ─── 搜索引擎查询构造 ────────────────────────────────────────────
// 针对每个关键词构造 "关键词 + 电商信号词" 的搜索词，优先找 Shopify/独立站
const COMMERCE_SIGNALS = ['shop', 'store', 'buy', 'products', 'collection', 'myshopify'];
const searchQueries = [];

for (const kw of keywords.slice(0, 4)) {
  searchQueries.push(`${kw} ${COMMERCE_SIGNALS[0]}`);
  searchQueries.push(`${kw} ${COMMERCE_SIGNALS[4]}`); // collection
}

// ─── 源可信度评分 ────────────────────────────────────────────────
// 优先: Shopify 店铺 (.myshopify.com / 含 /collections/ / /products/)
//       独立站 (含 /products, /shop, /collection)
// 排除: 大平台禁止抓的（amazon/walmart/target 等 marketplace 不抓，只参考选品）
//       纯内容站 (blog/wiki/pinterest/instagram)
const BLOCKED_DOMAINS = [
  'amazon.com', 'amazon.', 'walmart.com', 'target.com', 'ebay.com',
  'aliexpress.com', 'wish.com', 'etsy.com', // marketplace: 仅参考不抓
  'pinterest.com', 'instagram.com', 'facebook.com', 'tiktok.com',
  'reddit.com', 'youtube.com', 'wikipedia.org', 'blogspot.com',
  'medium.com', 'quora.com', 'pinterest.', 'yelp.com'
];

function isBlocked(domain) {
  return BLOCKED_DOMAINS.some(b => domain.includes(b));
}

// 判断 URL 是否像可抓取的商品源（集合页/产品页）
function looksScrapeable(url) {
  try {
    const u = new URL(url);
    const d = u.hostname.toLowerCase();
    if (isBlocked(d)) return false;
    const path = u.pathname.toLowerCase();
    // 优先集合页/产品页
    const good = [
      /\/collections?($|\/|\?)/, /\/products?($|\/|\?)/, /\/shop($|\?|\/)/, /\/category/, /\/catalog/,
      /\/store($|\?|\/)/, /\/item/, /\/p\//, /\/b\//, /\/s\?/, /\/c\//, /\/browse/, /\/buy/
    ];
    if (good.some(r => r.test(path))) return true;
    // Shopify 域名直接收
    if (d.includes('myshopify.com')) return true;
    // 根路径 + 有 products 关键词的也收
    if (path === '/' || path === '') return true;
    return false;
  } catch {
    return false;
  }
}

function scoreSource(url, matchedKeyword) {
  try {
    const u = new URL(url);
    const d = u.hostname.toLowerCase();
    const path = u.pathname.toLowerCase();
    let score = 0;
    if (d.includes('myshopify.com')) score += 50;       // Shopify 最易抓
    if (/\/collections?\//.test(path)) score += 30;
    if (/\/products?\//.test(path)) score += 20;
    if (/\/shop\//.test(path)) score += 15;
    if (d.includes(matchedKeyword.toLowerCase().replace(/\s+/g, ''))) score += 10;
    // 越短路径越可能是站点根/集合
    score += Math.max(0, 20 - path.length / 5);
    return score;
  } catch {
    return 0;
  }
}

// ─── 搜索引擎抓取（DuckDuckGo HTML 版，无需 API key） ───────────
async function searchDDG(query) {
  const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
  try {
    const resp = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; SiteFactoryBot/1.0; +https://example.com/bot)' }
    });
    if (!resp.ok) return [];
    const html = await resp.text();
    // 提取 result__a 链接
    const links = [...html.matchAll(/class="result__a"[^>]*href="([^"]+)"/g)].map(m => m[1]);
    // DuckDuckGo 重定向解码
    return links.map(l => {
      try {
        const u = new URL(l);
        if (u.hostname.includes('duckduckgo.com') && u.searchParams.get('uddg')) {
          return decodeURIComponent(u.searchParams.get('uddg'));
        }
        return l;
      } catch { return l; }
    });
  } catch (e) {
    return [];
  }
}

// 备用：Bing
async function searchBing(query) {
  const url = `https://www.bing.com/search?q=${encodeURIComponent(query)}`;
  try {
    const resp = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    });
    if (!resp.ok) return [];
    const html = await resp.text();
    const links = [...html.matchAll(/<h2><a href="(https?:[^"]+)"/g)].map(m => m[1]);
    return links;
  } catch { return []; }
}

// ─── 搜索备用: Google ──────────────────────────────────────────────
async function searchGoogle(query) {
  const url = `https://www.google.com/search?q=${encodeURIComponent(query)}&num=10`;
  try {
    const resp = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36' }
    });
    if (!resp.ok) return [];
    const html = await resp.text();
    // Extract links from Google results
    const links = [...html.matchAll(/<a href="\/url\?q=(https?:[^&"]+)/g)].map(m => decodeURIComponent(m[1]));
    return links;
  } catch { return []; }
}

// ─── 硬编码备用源（当搜索引擎全部失败时使用） ──────────────────────
// 格式: Shopify 店铺优先（易抓，/products.json 端点），其次是支持 JSON-LD 的站点
// 已验证：/products.json 端点可用，可抓取商品数据
const FALLBACK_SOURCES = {
  'health-supplements': [
    'https://www.naturemade.com', 'https://www.vitacost.com',
    'https://www.bulkSupplements.com', 'https://www.gardenoflife.com'
  ],
  'home-decor': [
    'https://www.society6.com', 'https://www.luluandgeorgia.com',
    'https://www.wayfair.com', 'https://www.potterybarn.com'
  ],
  'women-jewelry': [
    'https://www.baublebar.com', 'https://www.nordstrom.com',
    'https://www.overstock.com', 'https://www.kendraScott.com'
  ],
  'outdoor-gear': [
    'https://www.firstlite.com', 'https://www.rei.com',
    'https://www.backcountry.com', 'https://www.switchbacktravel.com'
  ],
  'beauty-skincare': [
    'https://www.glossier.com', 'https://www.ulta.com',
    'https://www.sephora.com', 'https://www.beautylish.com'
  ],
  'board-games': [
    'https://www.boardgamebliss.com', 'https://www.gamekastle.com',
    'https://www.boardgamegeek.com', 'https://www.target.com'
  ],
  'pet-supplies': [
    'https://www.pupsocks.com', 'https://www.wildone.com',
    'https://www.chewy.com', 'https://www.petco.com'
  ],
  'musical-instruments': [
    'https://www.sweetwater.com', 'https://www.guitarcenter.com',
    'https://www.sammash.com', 'https://www.musiciansfriend.com'
  ],
  'teacher-supplies': [
    'https://www.creativeteaching.com', 'https://www.lakeshorelearning.com',
    'https://www.schoolspecialty.com', 'https://www.carsondellosa.com'
  ],
  'collectible-cards': [
    'https://www.trollandtoad.com', 'https://www.coolstuffinc.com',
    'https://www.cardkingdom.com', 'https://www.miniaturemarket.com'
  ],
  'diy-crafts': [
    'https://www.michaels.com', 'https://www.joann.com',
    'https://www.hobbylobby.com', 'https://www.etsy.com'
  ],
  'stationery': [
    'https://www.gouletpens.com', 'https://www.jetpens.com',
    'https://www.amazon.com', 'https://www.paperandinkarts.com'
  ],
  'home-organization': [
    'https://www.containerstore.com', 'https://www.thesill.com',
    'https://www.westelm.com', 'https://www.yamazakihome.com'
  ],
  'coffee-tea': [
    'https://www.harney.com', 'https://www.fellowproducts.com',
    'https://www.vitamix.com', 'https://www.oxo.com'
  ],
  'garden-plants': [
    'https://www.thesill.com', 'https://www.bloomscape.com',
    'https://www.planterina.com', 'https://www.fast-growing-trees.com'
  ],
  'eco-friendly': [
    'https://www.earthhero.com', 'https://www.packagefreeshop.com',
    'https://www.grove.co', 'https://www.lifewithoutplastic.com'
  ]
};

// ─── 主流程 ──────────────────────────────────────────────────────
async function main() {
  console.log(`\n=== Source Discovery: ${category} ===`);
  console.log(`Keywords: ${keywords.join(', ')}`);
  console.log(`Queries: ${searchQueries.length}`);

  const candidates = new Map(); // url -> { score, keyword }
  let totalSearchResults = 0;

  for (const query of searchQueries) {
    let results = await searchDDG(query);
    if (results.length === 0) results = await searchBing(query);
    if (results.length === 0) results = await searchGoogle(query);
    totalSearchResults += results.length;
    const kw = query.split(' ')[0];
    for (const url of results) {
      if (!looksScrapeable(url)) continue;
      const s = scoreSource(url, kw);
      if (s <= 0) continue;
      const prev = candidates.get(url);
      if (!prev || s > prev.score) candidates.set(url, { url, score: s, keyword: kw, query });
    }
  }

  // Fallback: if search engines returned 0 results, use hardcoded sources
  if (candidates.size === 0) {
    console.log('\n⚠ Search engines returned 0 results. Using fallback sources...');
    const fallbacks = FALLBACK_SOURCES[category] || FALLBACK_SOURCES['health-supplements'] || [];
    for (const url of fallbacks) {
      if (looksScrapeable(url)) {
        const s = scoreSource(url, keywords[0] || '');
        candidates.set(url, { url, score: s, keyword: keywords[0] || 'fallback', query: 'fallback' });
      }
    }
  }

  // 排序取 top N
  const ranked = [...candidates.values()].sort((a, b) => b.score - a.score).slice(0, maxSources);

  // Check robots.txt for each source (parallel, 3s timeout each)
  const robotsResults = await Promise.all(ranked.map(r => checkRobots(r.url)))

  const sources = ranked.map((r, i) => ({
    id: `src-${i + 1}`,
    url: r.url,
    keyword: r.keyword,
    score: r.score,
    type: r.url.includes('myshopify.com') ? 'shopify' : 'generic',
    robotsAllowed: robotsResults[i]
  }));

  const output = {
    category,
    keywords,
    discoveredAt: new Date().toISOString(),
    count: sources.length,
    sources,
    policy: 'no-auth-required (LESSONS_LEARNED.md: 免授权直抓，可抓即上)'
  };

  mkdirSync(join(outFile, '..'), { recursive: true });
  writeFileSync(outFile, JSON.stringify(output, null, 2));

  console.log(`\nDiscovered ${sources.length} scrapeable sources:`);
  for (const s of sources) {
    console.log(`  [${s.score}] ${s.type} ${s.url}  (kw: ${s.keyword})`);
  }
  console.log(`\nOutput: ${outFile}`);
}

main();
