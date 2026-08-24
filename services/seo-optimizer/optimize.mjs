#!/usr/bin/env node
// SEO Optimizer Agent — SEO优化
// 检查: 标题标签结构, 图片alt文本, URL结构, 内部链接, meta标签, sitemap
// 用法: node optimize.mjs --site <siteDir>

import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
function option(name, fallback) { const idx = args.indexOf(`--${name}`); return idx === -1 ? fallback : args[idx + 1] ?? fallback; }

const siteDir = resolve(option('site', process.cwd()));
const auditOnly = args.includes('--audit-only');
const reportPath = join(siteDir, 'seo-report.json');

function readJSON(path, fallback) {
  if (!existsSync(path)) return fallback;
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return fallback; }
}

// ─── Check 1: Meta Tags ─────────────────────────────────────────
function checkMetaTags() {
  const errors = [];
  const layoutPath = join(siteDir, 'app', 'layout.tsx');
  if (!existsSync(layoutPath)) return { status: 'fail', details: 'layout.tsx missing', errors: ['app/layout.tsx not found'] };
  const layout = readFileSync(layoutPath, 'utf8');
  if (!layout.includes('metadata')) errors.push('missing metadata export in layout.tsx');
  if (!layout.includes('title:')) errors.push('missing title in metadata');
  if (!layout.includes('description:')) errors.push('missing description in metadata');
  return errors.length === 0
    ? { status: 'pass', details: 'metadata, title, description present' }
    : { status: 'fail', details: `${errors.length} meta tag issues`, errors };
}

// ─── Check 2: Image Alt Text ────────────────────────────────────
function checkImageAlt() {
  const errors = [];
  const appDir = join(siteDir, 'app');
  if (!existsSync(appDir)) return { status: 'fail', details: 'app/ missing', errors: ['app/ not found'] };
  function scanDir(dir) {
    const entries = readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) { scanDir(fullPath); }
      else if (entry.name.endsWith('.tsx')) {
        const content = readFileSync(fullPath, 'utf8');
        const imgMatches = content.match(/<img\s+[^>]*>/g) || [];
        for (const imgTag of imgMatches) {
          if (!imgTag.includes('alt=')) errors.push(`${entry.name}: <img> without alt attribute`);
          if (imgTag.includes('alt=""')) errors.push(`${entry.name}: <img> with empty alt=""`);
        }
      }
    }
  }
  try { scanDir(appDir); } catch (e) { errors.push(`scan failed: ${e.message}`); }
  return errors.length === 0 ? { status: 'pass', details: 'all images have alt text' } : { status: 'fail', details: `${errors.length} image alt issues`, errors };
}

// ─── Check 3: URL Structure ─────────────────────────────────────
function checkURLStructure() {
  const errors = [];
  const requiredRoutes = ['app/page.tsx','app/shop/page.tsx','app/product/[id]/page.tsx','app/about/page.tsx','app/cart/page.tsx','app/checkout/page.tsx','app/privacy/page.tsx','app/refund/page.tsx','app/terms/page.tsx'];
  for (const route of requiredRoutes) { if (!existsSync(join(siteDir, route))) errors.push(`missing route: ${route}`); }
  if (!existsSync(join(siteDir, 'app', 'returns', 'page.tsx'))) errors.push('missing app/returns/page.tsx');
  return errors.length === 0 ? { status: 'pass', details: 'all required routes present' } : { status: 'fail', details: `${errors.length} missing routes`, errors };
}

// ─── Check 4: Internal Links ────────────────────────────────────
function checkInternalLinks() {
  const errors = [];
  const appDir = join(siteDir, 'app');
  if (!existsSync(appDir)) return { status: 'fail', details: 'app/ missing', errors: ['app/ not found'] };
  let totalLinks = 0; let internalLinks = 0;
  function scanDir(dir) {
    const entries = readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) { scanDir(fullPath); }
      else if (entry.name.endsWith('.tsx')) {
        const content = readFileSync(fullPath, 'utf8');
        const linkMatches = content.match(/href=["'`]([^"'`]+)["'`]/g) || [];
        for (const linkMatch of linkMatches) {
          totalLinks++;
          const href = linkMatch.match(/href=["'`]([^"'`]+)["'`]/)[1];
          if (href.startsWith('/') || href.startsWith('./')) internalLinks++;
        }
      }
    }
  }
  try { scanDir(appDir); } catch (e) { errors.push(`scan failed: ${e.message}`); }
  if (totalLinks < 5) errors.push(`only ${totalLinks} total links (need 5+)`);
  if (internalLinks < 3) errors.push(`only ${internalLinks} internal links (need 3+)`);
  return errors.length === 0 ? { status: 'pass', details: `${internalLinks}/${totalLinks} internal links` } : { status: 'fail', details: `${errors.length} link issues`, errors };
}

// ─── Check 5: Sitemap & Robots ──────────────────────────────────
function checkSitemap() {
  const errors = [];
  const sitemapTsPath = join(siteDir, 'app', 'sitemap.ts');
  const sitemapXmlPath = join(siteDir, 'public', 'sitemap.xml');
  if (!existsSync(sitemapTsPath) && !existsSync(sitemapXmlPath)) errors.push('no sitemap found');
  const robotsPath = join(siteDir, 'public', 'robots.txt');
  const robotsTsPath = join(siteDir, 'app', 'robots.ts');
  if (!existsSync(robotsPath) && !existsSync(robotsTsPath)) errors.push('no robots found');
  return errors.length === 0 ? { status: 'pass', details: 'sitemap and robots.txt present' } : { status: 'fail', details: `${errors.length} SEO file issues`, errors };
}

// ─── Generate Sitemap & Robots ──────────────────────────────────
function generateSEOFiles(siteDir, domain) {
  const productsPath = join(siteDir, 'data', 'products.json');
  const data = readJSON(productsPath, { products: [] });
  const products = data.products ?? [];
  const baseUrl = `https://${domain || 'example.com'}`;
  const urls = [
    { loc: `${baseUrl}/`, priority: '1.0', changefreq: 'daily' },
    { loc: `${baseUrl}/shop`, priority: '0.9', changefreq: 'daily' },
    { loc: `${baseUrl}/about`, priority: '0.5', changefreq: 'monthly' },
    { loc: `${baseUrl}/privacy`, priority: '0.3', changefreq: 'yearly' },
    { loc: `${baseUrl}/refund`, priority: '0.3', changefreq: 'yearly' },
    { loc: `${baseUrl}/terms`, priority: '0.3', changefreq: 'yearly' },
    { loc: `${baseUrl}/returns`, priority: '0.3', changefreq: 'yearly' },
  ];
  for (const product of products) { urls.push({ loc: `${baseUrl}/product/${product.id}`, priority: '0.8', changefreq: 'weekly' }); }
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.map(u => `  <url>\n    <loc>${u.loc}</loc>\n    <priority>${u.priority}</priority>\n    <changefreq>${u.changefreq}</changefreq>\n  </url>`).join('\n') + '\n</urlset>';
  const publicDir = join(siteDir, 'public');
  mkdirSync(publicDir, { recursive: true });
  writeFileSync(join(publicDir, 'sitemap.xml'), xml);
  const robots = `User-agent: *\nAllow: /\nSitemap: ${baseUrl}/sitemap.xml\n`;
  writeFileSync(join(publicDir, 'robots.txt'), robots);
  return urls.length;
}

// ─── Main ───────────────────────────────────────────────────────
function main() {
  console.log(`\n=== SEO Optimizer: ${siteDir} ===`);
  const checks = {
    'meta-tags': checkMetaTags(),
    'image-alt': checkImageAlt(),
    'url-structure': checkURLStructure(),
    'internal-links': checkInternalLinks(),
    'sitemap-robots': checkSitemap(),
  };
  if (auditOnly) {
    console.log('  [seo] Audit-only: preserved App Router sitemap and robots sources');
  } else {
    const urlCount = generateSEOFiles(siteDir, 'example.com');
    console.log(`  [seo] Generated sitemap.xml (${urlCount} URLs) and robots.txt`);
  }
  const allPass = Object.values(checks).every(c => c.status === 'pass');
  const errors = Object.entries(checks).filter(([, c]) => c.status === 'fail').flatMap(([name, c]) => (c.errors ?? []).map(e => `${name}: ${e}`));
  const report = { siteDir, passed: allPass, checks, errors, timestamp: new Date().toISOString() };
  mkdirSync(siteDir, { recursive: true });
  writeFileSync(reportPath, JSON.stringify(report, null, 2));
  for (const [name, c] of Object.entries(checks)) {
    const icon = c.status === 'pass' ? 'PASS' : 'FAIL';
    console.log(`  [${icon}] ${name}: ${c.details}`);
  }
  console.log(`\n  Result: ${allPass ? 'PASS — SEO optimized' : `FAIL — ${errors.length} error(s)`}`);
  if (!allPass) process.exit(1);
}

main();
