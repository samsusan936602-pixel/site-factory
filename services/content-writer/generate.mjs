#!/usr/bin/env node
// Content Writer Agent — 生成产品描述和SEO内容
// 功能: 产品标题优化, Meta描述生成, 结构化数据(JSON-LD), 产品描述丰富
// 用法: node generate.mjs --site <siteDir> [--product <productId>]

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
function option(name, fallback) { const idx = args.indexOf(`--${name}`); return idx === -1 ? fallback : args[idx + 1] ?? fallback; }

const siteDir = resolve(option('site', process.cwd()));
const targetProductId = option('product', null);
const auditOnly = args.includes('--audit-only');

function readJSON(path, fallback) {
  if (!existsSync(path)) return fallback;
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return fallback; }
}

// ─── Product Description Generator ──────────────────────────────
const descriptionTemplates = {
  default: (title, category) => `Experience the exceptional quality of ${title}. Crafted with premium materials and designed for discerning customers who value both aesthetics and functionality. Perfect for everyday use and special occasions alike.`,
  
  tea: (title) => `Savor the rich, complex flavors of ${title}. Sourced from the finest estates and expertly blended to create a truly memorable tea experience. Each sip reveals layers of flavor that delight the senses.`,
  
  coffee: (title) => `Discover the bold, distinctive taste of ${title}. Carefully roasted in small batches to preserve the unique character of each bean. A perfect balance of aroma, body, and finish.`,
  
  supplements: (title) => `Support your wellness journey with ${title}. Formulated with premium ingredients and rigorously tested for purity and potency. Trusted by health-conscious individuals worldwide.`,
  
  home: (title) => `Transform your space with ${title}. Thoughtfully designed to combine beauty and practicality, making everyday organization effortless. Built to last with sustainable materials.`,
  
  jewelry: (title) => `Adorn yourself with ${title}. Each piece is meticulously crafted to capture light and attention. A timeless addition to your collection that transitions seamlessly from day to evening.`,
  
  pet: (title) => `Give your pet the best with ${title}. Designed for comfort, safety, and happiness. Loved by pets and trusted by their owners for superior quality and durability.`,
};

function getCategoryKey(category) {
  const cat = (category || '').toLowerCase();
  if (cat.includes('tea')) return 'tea';
  if (cat.includes('coffee')) return 'coffee';
  if (cat.includes('supplement') || cat.includes('vitamin') || cat.includes('health')) return 'supplements';
  if (cat.includes('home') || cat.includes('organiz') || cat.includes('storage')) return 'home';
  if (cat.includes('jewelr') || cat.includes('accessor')) return 'jewelry';
  if (cat.includes('pet')) return 'pet';
  return 'default';
}

function generateDescription(title, category) {
  const key = getCategoryKey(category);
  const template = descriptionTemplates[key] || descriptionTemplates.default;
  return template(title, category);
}

// ─── Meta Description Generator ─────────────────────────────────
function generateMetaDescription(title, category, price) {
  const priceStr = price ? ` Just $${price.toFixed(2)}.` : '';
  const categoryStr = category ? ` Premium ${category}.` : '';
  return `Shop ${title}.${categoryStr}${priceStr} Free shipping over $50. 7-day returns. Order now!`;
}

// ─── SEO Title Generator ────────────────────────────────────────
function generateSEOTitle(title, siteName) {
  if (title.length > 60) {
    title = title.substring(0, 57) + '...';
  }
  return `${title} | ${siteName}`;
}

// ─── JSON-LD Structured Data Generator ──────────────────────────
function generateProductJSONLD(product, siteName) {
  return {
    '@context': 'https://schema.org/',
    '@type': 'Product',
    name: product.title,
    description: product.description || generateDescription(product.title, product.category),
    brand: { '@type': 'Brand', name: siteName },
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'USD',
      availability: product.variants?.some(v => v.available) ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
    aggregateRating: product.rating ? {
      '@type': 'AggregateRating',
      ratingValue: product.rating,
      reviewCount: product.reviewCount || 1,
    } : undefined,
  };
}

// ─── Enrich Products ────────────────────────────────────────────
function enrichProducts(siteDir, targetId) {
  const productsPath = join(siteDir, 'data', 'products.json');
  if (!existsSync(productsPath)) {
    // Also check lib/data/products.ts
    const tsPath = join(siteDir, 'lib', 'data', 'products.ts');
    console.log(`  [content-writer] No data/products.json found`);
    if (!existsSync(tsPath)) {
      console.log(`  [content-writer] No lib/data/products.ts found either`);
      return { enriched: 0, errors: ['no products file found'] };
    }
  }

  const data = readJSON(productsPath, { products: [] });
  const products = data.products ?? [];
  let enriched = 0;
  const errors = [];

  // Load site name from globals.css or design
  let siteName = 'Store';
  const globalsPath = join(siteDir, 'app', 'globals.css');
  if (existsSync(globalsPath)) {
    const globals = readFileSync(globalsPath, 'utf8');
    // Can't extract SITE_NAME from template, use a fallback
  }

  for (const product of products) {
    if (targetId && product.id !== targetId) continue;

    // Enrich description if missing or too short
    if (!product.description || product.description.length < 50) {
      product.description = generateDescription(product.title, product.category);
      enriched++;
    }

    // Add SEO fields
    product.seoTitle = generateSEOTitle(product.title, siteName);
    product.metaDescription = generateMetaDescription(product.title, product.category, product.price);
    
    // Add JSON-LD
    product.jsonLd = generateProductJSONLD(product, siteName);
  }

  // Save enriched products
  if (enriched > 0 || targetId) {
    writeFileSync(productsPath, JSON.stringify(data, null, 2));
  }

  // Generate JSON-LD file for all products
  const jsonLdDir = join(siteDir, 'public', 'json-ld');
  mkdirSync(jsonLdDir, { recursive: true });
  for (const product of products) {
    const jsonLd = generateProductJSONLD(product, siteName);
    writeFileSync(join(jsonLdDir, `product-${product.id}.json`), JSON.stringify(jsonLd, null, 2));
  }

  return { enriched, total: products.length, errors };
}

// ─── Main ───────────────────────────────────────────────────────
function main() {
  console.log(`\n=== Content Writer: ${siteDir} ===`);
  if (auditOnly) {
    const data = readJSON(join(siteDir, 'data', 'products.json'), { products: [] });
    const products = data.products ?? [];
    const errors = [];
    const descriptions = new Set();
    for (const product of products) {
      if (!product.description || product.description.length < 50) errors.push(`${product.id}: description shorter than 50 characters`);
      if (descriptions.has(product.description)) errors.push(`${product.id}: duplicate description`);
      descriptions.add(product.description);
    }
    const productPagePath = join(siteDir, 'app', 'product', '[id]', 'page.tsx');
    const productPage = existsSync(productPagePath) ? readFileSync(productPagePath, 'utf8') : '';
    if (!productPage.includes("'@type': 'Product'") || !productPage.includes('application/ld+json')) {
      errors.push('product page JSON-LD implementation missing');
    }
    const result = { enriched: 0, total: products.length, auditOnly: true, errors };
    writeFileSync(join(siteDir, 'content-writer-report.json'), JSON.stringify({ ...result, timestamp: new Date().toISOString() }, null, 2));
    console.log(`  Audited: ${products.length} products; ${errors.length} issue(s)`);
    console.log(`\n  Result: ${errors.length ? 'WARN' : 'PASS'} — source copy preserved`);
    return;
  }
  const result = enrichProducts(siteDir, targetProductId);
  console.log(`  Enriched: ${result.enriched}/${result.total} products`);
  if (result.errors?.length > 0) {
    console.log(`  Errors: ${result.errors.join('; ')}`);
  }
  console.log(`  JSON-LD files generated in public/json-ld/`);
  
  const reportPath = join(siteDir, 'content-writer-report.json');
  writeFileSync(reportPath, JSON.stringify({ ...result, timestamp: new Date().toISOString() }, null, 2));
  
  console.log(`\n  Result: ${result.enriched > 0 ? 'PASS' : 'SKIP'} — ${result.enriched} descriptions enriched, JSON-LD generated`);
}

main();
