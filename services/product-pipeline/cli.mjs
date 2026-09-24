#!/usr/bin/env node
// Product Pipeline v2 — Fixed: image dedup, image-product matching, unique main images
// Fixes: same image used across different products, generic category images

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync, unlinkSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import sharp from 'sharp';
import { createHash } from 'node:crypto';

const args = process.argv.slice(2);
function flag(name) { return args.includes(`--${name}`); }
function option(name, fallback) { const idx = args.indexOf(`--${name}`); return idx === -1 ? fallback : args[idx + 1] ?? fallback; }
const verbose = flag('verbose');

const sourcePath = option('source', './fixtures/sample-source.json');
const outDir = resolve(option('out', './out/site-products'));
const minWidth = Number(option('min-width', '800'));
const minHeight = Number(option('min-height', '800'));
const dryRun = flag('dry-run');
const maxProducts = Number(option('limit', '20'));

const source = JSON.parse(readFileSync(resolve(sourcePath), 'utf8'));
const site = source.site ?? { slug: 'unknown', defaultCurrency: 'USD' };

// ─── UTILS ──────────────────────────────────────────────────────
function normalizeString(value) { return typeof value === 'string' ? value.trim() : ''; }
function firstNonEmpty(...values) { return values.find((value) => normalizeString(value)) ?? ''; }
function toSlug(value) { return normalizeString(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''); }

// ─── HTML ENTITY DECODER ────────────────────────────────────────
function decodeHTMLEntities(text) {
  if (!text) return '';
  return text
    .replace(/&#0*34;/g, '"')
    .replace(/&#0*38;/g, '&')
    .replace(/&#0*39;/g, "'")
    .replace(/&#0*60;/g, '<')
    .replace(/&#0*62;/g, '>')
    .replace(/&#x0*22;/gi, '"')
    .replace(/&#x0*26;/gi, '&')
    .replace(/&#x0*27;/gi, "'")
    .replace(/&#x0*3c;/gi, '<')
    .replace(/&#x0*3e;/gi, '>')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

// ─── BRAND NAME STRIPPER ────────────────────────────────────────
// Remove brand identifiers from product titles (Really Good Stuff®, etc.)
const BRAND_PATTERNS = [
  /Really Good Stuff®?/gi,
  /Really Good Stuff\b/gi,
  /®/g,
  /™/g,
  /\b(RGS)\b/gi,
  /\b[А-Яа-яA-Za-z]+\s+Brand\b/gi,
];
function stripBrandFromTitle(title) {
  let cleaned = title;
  for (const pattern of BRAND_PATTERNS) {
    cleaned = cleaned.replace(pattern, '');
  }
  return cleaned.replace(/\s{2,}/g, ' ').trim();
}

function parsePrice(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  const text = normalizeString(value);
  if (!text) return 0;
  const cleaned = text.replace(/[^0-9.,]/g, '').replace(/,(?=\d{3}(?:\D|$))/g, '');
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

function parseOptionsFromVariantTitle(title) {
  const text = normalizeString(title);
  if (!text) return {};
  const parts = text.split(/\s*[|/]\s*/);
  const options = {};
  for (const part of parts) {
    const [key, value] = part.split(/\s*:\s*/);
    if (key && value) options[normalizeString(key)] = normalizeString(value);
  }
  return Object.keys(options).length ? options : { Variant: text };
}

function extractJsonLdProducts(html) {
  const blocks = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  return blocks.flatMap((match) => {
    try { const value = JSON.parse(match[1]); return Array.isArray(value) ? value : value['@graph'] ?? [value]; } catch { return []; }
  }).filter((value) => value?.['@type'] === 'Product');
}

function parseShopifyJson(text) {
  try {
    const value = JSON.parse(text);
    if (value && typeof value === 'object' && value.title && value.variants) return value;
  } catch {}
  return null;
}

// ─── SHOPIFY COLLECTION SCRAPER ──────────────────────────────────
// Fetch product links from a Shopify collection page, then fetch each product's JSON
async function scrapeShopifyCollection(collectionUrl, limit = 20) {
  const products = [];
  try {
    // Fetch collection page
    const html = await fetchText(collectionUrl);
    
    // Extract product links
    const productLinks = [...html.matchAll(/href="(\/products\/[^"]+)"/g)].map(m => m[1]);
    const uniqueLinks = [...new Set(productLinks)].slice(0, limit);
    
    if (verbose) console.log(`  Found ${productLinks.length} product links (${uniqueLinks.length} unique, limit=${limit})`);
    
    // Fetch each product's JSON endpoint
    const baseUrl = new URL(collectionUrl).origin;
    for (const link of uniqueLinks) {
      try {
        const productUrl = `${baseUrl}${link}.json`;
        const productData = await fetchJson(productUrl);
        if (productData?.product) {
          products.push(productData.product);
        }
      } catch (e) {
        if (verbose) console.log(`  Failed to fetch product JSON: ${link} - ${e.message}`);
      }
    }
  } catch (e) {
    if (verbose) console.log(`  Failed to scrape Shopify collection: ${collectionUrl} - ${e.message}`);
  }
  return products;
}

// ─── DETECT SHOPIFY STORE ────────────────────────────────────────
function isShopifyStore(html) {
  return html.includes('Shopify.theme') || html.includes('cdn.shopify.com');
}

async function fetchText(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  try {
    const response = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36' },
      signal: ctrl.signal
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.text();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchJson(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  try {
    const response = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36' },
      signal: ctrl.signal
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchBuffer(url) {
  const response = await fetch(url, { headers: { 'User-Agent': 'SiteFactoryProductPipeline/2.0' } });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

function normalizeImageArray(value) {
  if (Array.isArray(value)) return value.filter((item) => typeof item === 'string' && /^https?:\/\//i.test(item));
  if (typeof value === 'string' && /^https?:\/\//i.test(value)) return [value];
  return [];
}

// ─── IMAGE DEDUP: dhash (difference hash) using adjacent pixels ─
async function computeImageHash(url) {
  try {
    const buffer = await fetchBuffer(url);
    // Resize to 9x8 greyscale (dhash standard: 9 columns, 8 rows)
    const resized = await sharp(buffer)
      .resize(9, 8, { fit: 'fill' })
      .greyscale()
      .raw()
      .toBuffer();
    // Compare each pixel to its right neighbor
    let bits = '';
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const idx = row * 9 + col;
        bits += resized[idx] < resized[idx + 1] ? '1' : '0';
      }
    }
    return createHash('md5').update(bits).digest('hex');
  } catch {
    return null;
  }
}

// ─── IMAGE-PRODUCT MATCHING: check if image filename matches product name ──
function imageMatchesProductTitle(imageUrl, productTitle) {
  try {
    const filename = basename(new URL(imageUrl).pathname).toLowerCase().replace(/\.(jpg|jpeg|png|webp|gif|svg)$/i, '');
    const titleWords = productTitle.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(w => w.length > 2);
    // At least 1 title word should appear in filename (for product-specific images)
    const matches = titleWords.filter(w => filename.includes(w));
    return matches.length >= 1;
  } catch {
    return false;
  }
}

// ─── IMAGE EVALUATION: enhanced with dedup and matching ─────────
function hasWatermarkHint(url) {
  const text = url.toLowerCase();
  return /watermark|wm|shutterstock|gettyimages|istock|alamy|unsplash|pexels|pixabay/.test(text);
}

// Check for brand logo/text overlay patterns in image filename
function hasBrandOverlayHint(url) {
  const text = url.toLowerCase();
  return /brand|badge|logo|promo|sale|banner.*text|overlay|sticker|ribbon/.test(text);
}

// Check if image is promotional or lifestyle (not pure product shot)
function isPromotionalImage(url) {
  const text = url.toLowerCase();
  return /promo|lifestyle|in-use|action|scene|model|lifestyle-shot/.test(text);
}

function normalizeFilenameHint(url) {
  try { return basename(new URL(url).pathname).toLowerCase(); } catch { return ''; }
}

function estimateSubjectScore(stats) {
  if (!stats || !stats.channels) return 0;
  const dominantShare = Math.max(...stats.channels.map((ch) => ch.mean ?? 0)) / 255;
  const dominantVariance = Math.max(...stats.channels.map((ch) => (ch.stdev ?? 0) / 128));
  const saturationBias = stats.isOpaque ? 0.05 : 0;
  return Math.min(1, dominantShare * 0.55 + dominantVariance * 0.4 + saturationBias);
}

// Check if image is a generic/stock image (not product-specific)
function isGenericImage(url) {
  const filename = normalizeFilenameHint(url);
  // Generic patterns that indicate non-product images
  const genericPatterns = [
    /banner/i, /hero/i, /background/i, /bg\./i, /logo/i, /icon/i,
    /header/i, /footer/i, /slider/i, /carousel/i, /placeholder/i,
    /default/i, /avatar/i, /profile/i, /storefront/i, /shop/i,
    /about/i, /contact/i, /shipping/i, /payment/i
  ];
  return genericPatterns.some(p => p.test(filename));
}

async function evaluateImage(url, productTitle = '') {
  const buffer = await fetchBuffer(url);
  const metadata = await sharp(buffer).metadata();
  const stats = await sharp(buffer).stats();
  const filenameHint = normalizeFilenameHint(url);
  const urlHint = url.toLowerCase();
  const width = metadata.width ?? 0;
  const height = metadata.height ?? 0;
  const size = buffer.byteLength ?? 0;
  const format = normalizeString(metadata.format);
  const watermarkHint = hasWatermarkHint(urlHint) || hasWatermarkHint(filenameHint);
  const brandOverlayHint = hasBrandOverlayHint(urlHint) || hasBrandOverlayHint(filenameHint);
  const promoHint = isPromotionalImage(urlHint) || isPromotionalImage(filenameHint);
  const genericHint = isGenericImage(url);
  const backgroundClean = (stats.dominant?.r ?? 0) > 240 && (stats.dominant?.g ?? 0) > 240 && (stats.dominant?.b ?? 0) > 240;
  const subjectScore = estimateSubjectScore(stats);

  // Blur detection: laplacian variance — low value = blurry
  let blurScore = 999;
  try {
    const grey = await sharp(buffer).greyscale().raw().toBuffer();
    const w = metadata.width, h = metadata.height;
    let lapSum = 0;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = y * w + x;
        const laplacian = -4 * grey[idx] + grey[idx-1] + grey[idx+1] + grey[idx-w] + grey[idx+w];
        lapSum += laplacian * laplacian;
      }
    }
    blurScore = lapSum / ((w-2) * (h-2));
  } catch {}

  // Image must be large enough for product display
  const minWidthGate = width >= minWidth;
  const minHeightGate = height >= minHeight;

  // Aspect ratio check: product images should be roughly square-ish (not banner-shaped)
  const aspectRatio = width / height;
  const aspectRatioOk = aspectRatio > 0.5 && aspectRatio < 2.0; // Not too wide, not too tall

  // Blur gate: reject blurry images (threshold ~100, lower = blurrier)
  const blurOk = blurScore >= 80;

  // Dedup hash
  const imageHash = await computeImageHash(url);

  const passed = minWidthGate && minHeightGate && !watermarkHint && !brandOverlayHint && !promoHint && !genericHint && aspectRatioOk && blurOk && subjectScore >= 0.45;

  return {
    url,
    width,
    height,
    size,
    format,
    watermarkHint,
    brandOverlayHint,
    promoHint,
    genericHint,
    backgroundClean,
    subjectScore,
    blurScore: Math.round(blurScore),
    aspectRatio: Math.round(aspectRatio * 100) / 100,
    imageHash,
    passed
  };
}

// ─── IMAGE COLLECTION: collect ALL possible images for a product ──
function collectAllImages(raw, sourceUrl) {
  const allImages = [];

  // 1. Main product image(s)
  if (raw.image) allImages.push(...normalizeImageArray(raw.image));

  // 2. Images array
  if (Array.isArray(raw.images)) allImages.push(...normalizeImageArray(raw.images));

  // 3. Photos array
  if (Array.isArray(raw.photos)) allImages.push(...normalizeImageArray(raw.photos));

  // 4. Gallery array
  if (Array.isArray(raw.gallery)) allImages.push(...normalizeImageArray(raw.gallery));

  // 5. Additional images from offers
  if (raw.offers) {
    const offers = Array.isArray(raw.offers) ? raw.offers : [raw.offers];
    for (const offer of offers) {
      if (offer.image) allImages.push(...normalizeImageArray(offer.image));
      if (Array.isArray(offer.images)) allImages.push(...normalizeImageArray(offer.images));
    }
  }

  // 6. Variants with images
  if (Array.isArray(raw.variants)) {
    for (const variant of raw.variants) {
      if (variant.image) allImages.push(...normalizeImageArray(variant.image));
      if (variant.imageSrc) allImages.push(...normalizeImageArray(variant.imageSrc));
      if (variant.featuredImage) allImages.push(...normalizeImageArray(variant.featuredImage));
    }
  }

  // 7. Shopify-specific: images may be objects with src property
  if (Array.isArray(raw.images)) {
    for (const img of raw.images) {
      if (img && typeof img === 'object' && img.src) {
        allImages.push(...normalizeImageArray(img.src));
      }
    }
  }

  if (verbose) console.log(`    collectAllImages: raw.image=${raw.image}, raw.images=${JSON.stringify(raw.images)?.substring(0, 100)}`);

  // Dedup by URL
  return [...new Set(allImages)];
}

// ─── MATERIALS ──────────────────────────────────────────────────
function deriveMaterialsFromText(text) {
  const materialPatterns = [/cotton/i, /polyester/i, /nylon/i, /leather/i, /steel/i, /aluminum/i, /plastic/i, /wood/i, /glass/i, /ceramic/i, /rubber/i, /silicone/i, /bamboo/i, /stainless/i];
  const found = materialPatterns.filter((pattern) => pattern.test(text)).map((pattern) => pattern.source.toLowerCase());
  return [...new Set(found)];
}

function mergeSpecs(base = {}, extra = {}) {
  return { ...base, ...Object.fromEntries(Object.entries(extra).filter(([, value]) => normalizeString(value))) };
}

// ─── NORMALIZE RECORD ───────────────────────────────────────────
function normalizeSourceRecord(raw, sourceUrl, sourceMeta = {}) {
  const offer = Array.isArray(raw.offers) ? raw.offers[0] : raw.offers;
  const images = collectAllImages(raw, sourceUrl);
  if (verbose) console.log(`    normalizeSourceRecord: images collected=${images.length}, raw.image=${raw.image}, raw.images=${raw.images?.length}`);
  const price = parsePrice(offer?.price ?? offer?.lowPrice ?? raw.price);
  const sku = firstNonEmpty(offer?.sku, offer?.mpn, raw.sku);
  const title = stripBrandFromTitle(decodeHTMLEntities(firstNonEmpty(raw.name, raw.title)));
  const description = normalizeString(raw.description).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
  const materials = Array.isArray(raw.material) ? raw.material.map(normalizeString).filter(Boolean)
    : normalizeString(raw.material) ? [normalizeString(raw.material)] : [];
  const dimensions = normalizeString(raw.weight) || normalizeString(raw.size) || '';
  const specs = {};
  if (dimensions) specs['Dimensions'] = dimensions;
  if (normalizeString(raw.brand)) specs['Brand'] = normalizeString(raw.brand);
  if (normalizeString(raw.color)) specs['Color'] = normalizeString(raw.color);
  if (normalizeString(raw.model)) specs['Model'] = normalizeString(raw.model);

  const variants = Array.isArray(raw.variants)
    ? raw.variants.map((variant, index) => ({
        id: firstNonEmpty(variant.id, variant.sku) || `${index + 1}`,
        sku: firstNonEmpty(variant.sku),
        title: firstNonEmpty(variant.title, variant.name, `Option ${index + 1}`),
        options: parseOptionsFromVariantTitle(firstNonEmpty(variant.title, variant.name)),
        price: parsePrice(variant.price ?? price),
        available: typeof variant.available === 'boolean' ? variant.available : true,
        image: firstNonEmpty(variant.image, variant.imageSrc, variant.featuredImage)
      }))
    : [{ id: 'default', sku, title: 'Default', options: {}, price, available: true, image: images[0] ?? '' }];

  return {
    id: firstNonEmpty(sku, toSlug(title)),
    title,
    description: description || title,
    price,
    currency: normalizeString(offer?.priceCurrency) || site.defaultCurrency || 'USD',
    images,
    materials,
    specs,
    sourceUrl,
    sourceOrigin: sourceMeta.origin ?? new URL(sourceUrl).origin,
    fetchedAt: new Date().toISOString(),
    variants,
    sourceType: sourceMeta.type ?? 'web'
  };
}

// ─── BUILD SITE PRODUCT ─────────────────────────────────────────
function buildSiteProduct(record, images) {
  const slug = toSlug(record.title);
  const product = {
    id: record.id,
    slug,
    sku: record.id,
    title: record.title,
    description: record.description || record.title,
    price: record.price,
    currency: record.currency,
    images: images.map((img, idx) => `/images/products/${slug}/${idx === 0 ? 'main' : `gallery-${idx}`}.webp`),
    materials: [...new Set([...record.materials, ...deriveMaterialsFromText(record.description)])],
    specs: mergeSpecs(record.specs, {
      Source: record.sourceUrl,
      'Source Type': record.sourceType,
      'Image Width': String(images[0]?.width ?? ''),
      'Image Height': String(images[0]?.height ?? '')
    }),
    options: Object.keys(record.variants[0]?.options ?? {}).length
      ? [{ name: Object.keys(record.variants[0].options)[0], values: [...new Set(record.variants.map((v) => Object.values(v.options)[0] ?? 'Default'))] }]
      : [],
    variants: record.variants.map((variant, idx) => ({
      id: `${record.id}-v${idx + 1}`,
      sku: variant.sku || record.id,
      title: variant.title || 'Default',
      options: variant.options,
      price: variant.price || record.price,
      available: variant.available,
      image: variant.image || (images[0] ?? '')
    })),
    featured: false,
    source: { url: record.sourceUrl, capturedAt: record.fetchedAt, status: 'temporary-source' },
    provenance: {
      sourceUrl: record.sourceUrl,
      sourceOrigin: record.sourceOrigin,
      sourceType: record.sourceType,
      sourceId: record.id,
      fetchedAt: record.fetchedAt,
      pipeline: { name: 'site-factory-product-pipeline', version: '2.0.0' },
      rawSnapshotRef: record.sourceUrl, // canonical pointer to the raw record (JSON-LD / Shopify product)
    }
  };
  return product;
}

// ─── PARALLEL PROCESSING HELPER ──────────────────────────────────
async function parallelLimit(items, fn, limit = 3) {
  const results = [];
  const executing = new Set();
  
  for (const item of items) {
    const p = fn(item).then(result => {
      executing.delete(p);
      return result;
    });
    executing.add(p);
    results.push(p);
    
    if (executing.size >= limit) {
      await Promise.race(executing);
    }
  }
  
  return Promise.allSettled(results);
}

// ─── MAIN PIPELINE ──────────────────────────────────────────────
mkdirSync(outDir, { recursive: true });
const manifest = {
  generatedAt: new Date().toISOString(),
  site,
  stats: { total: 0, passed: 0, failed: 0, duplicateImagesRejected: 0, genericImagesRejected: 0, brandOverlayRejected: 0, blurryRejected: 0 },
  products: []
};

// Global dedup: track image hashes across ALL products
const globalImageHashes = new Map(); // hash → { productId, url }

for (const entry of source.sources ?? []) {
  if (manifest.stats.passed >= maxProducts) break;
  const pages = Array.isArray(entry.urls) ? entry.urls : [entry.url];
  for (const pageUrl of pages) {
    if (manifest.stats.passed >= maxProducts) break;
    try {
      if (verbose) console.log(`  Fetching: ${pageUrl}`);
      const html = await fetchText(pageUrl);
      
      // Check if this is a Shopify store
      const isShopify = isShopifyStore(html);
      if (verbose) console.log(`  Shopify store: ${isShopify}`);
      
      let rawRecords = [];
      
      // Try Shopify collection scraping first
      if (isShopify) {
        const shopifyProducts = await scrapeShopifyCollection(pageUrl, maxProducts);
        for (const product of shopifyProducts) {
          rawRecords.push(normalizeSourceRecord(product, pageUrl, entry));
        }
        if (verbose) console.log(`  Scraped ${rawRecords.length} products from Shopify collection`);
      }
      
      // Fall back to JSON-LD extraction
      if (rawRecords.length === 0) {
        const jsonLdProducts = extractJsonLdProducts(html);
        for (const raw of jsonLdProducts) rawRecords.push(normalizeSourceRecord(raw, pageUrl, entry));
      }
      
      // Fall back to Shopify theme data
      if (rawRecords.length === 0) {
        const shopify = parseShopifyJson(html.includes('Shopify.theme') ? html : '');
        if (shopify) rawRecords.push(normalizeSourceRecord(shopify, pageUrl, entry));
      }
      
      if (rawRecords.length === 0) {
        if (verbose) console.log(`  No product data found at ${pageUrl}`);
        throw new Error('No product data found');
      }
      if (verbose) console.log(`  Found ${rawRecords.length} products at ${pageUrl}`);

      for (const record of rawRecords) {
        manifest.stats.total += 1;
        if (verbose) console.log(`  Processing product: ${record.title?.substring(0, 50)}... (${record.images?.length || 0} images)`);
        const approvedImages = [];
        const productHashes = []; // hashes for THIS product

        // Process images in parallel (max 3 concurrent)
        const imageUrls = record.images.slice(0, 5);
        const imageResults = await parallelLimit(imageUrls, async (imageUrl) => {
          try {
            if (verbose) console.log(`    Checking image: ${imageUrl.substring(0, 80)}...`);
            const result = await evaluateImage(imageUrl, record.title);
            if (verbose) console.log(`    Result: passed=${result.passed}, width=${result.width}, height=${result.height}, blur=${result.blurScore}, subject=${result.subjectScore.toFixed(2)}, generic=${result.genericHint}, watermark=${result.watermarkHint}, brand=${result.brandOverlayHint}, promo=${result.promoHint}`);
            return result;
          } catch (err) {
            return null;
          }
        }, 3);

        for (const result of imageResults) {
          if (result.status !== 'fulfilled' || !result.value) continue;
          const img = result.value;
          
          if (!img.passed) {
            // Track specific rejection reasons
            if (img.brandOverlayHint) manifest.stats.brandOverlayRejected++;
            else if (img.blurScore < 80) manifest.stats.blurryRejected++;
            continue;
          }

          // DEDUP CHECK: reject if hash already used by another product
          if (img.imageHash) {
            if (globalImageHashes.has(img.imageHash)) {
              const existing = globalImageHashes.get(img.imageHash);
              // Same hash = same image, reject for THIS product
              if (existing.productId !== record.id) {
                manifest.stats.duplicateImagesRejected++;
                continue;
              }
            }
            // Also reject if same product has duplicate images (different URLs, same content)
            if (productHashes.includes(img.imageHash)) continue;
            productHashes.push(img.imageHash);
          }

          // IMAGE-PRODUCT MATCH CHECK for main image (first approved image)
          if (approvedImages.length === 0) {
            const nameMatch = imageMatchesProductTitle(img.url, record.title);
            // If filename doesn't match product name, check if it's at least not generic
            if (!nameMatch && img.genericHint) {
              manifest.stats.genericImagesRejected++;
              continue;
            }
          }

          approvedImages.push(img);
          if (approvedImages.length >= 5) break; // Max 5 images per product
        }

        if (approvedImages.length === 0) {
          manifest.stats.failed += 1;
          continue;
        }

        // Register all images as used
        for (const img of approvedImages) {
          if (img.imageHash) {
            globalImageHashes.set(img.imageHash, { productId: record.id, url: img.url });
          }
        }

        const product = buildSiteProduct(record, approvedImages);
        manifest.products.push(product);
        manifest.stats.passed += 1;

        if (!dryRun) {
          const imageOutDir = join(outDir, 'images', product.slug);
          mkdirSync(imageOutDir, { recursive: true });
          for (const [idx, img] of approvedImages.entries()) {
            const buffer = await fetchBuffer(img.url);
            const outPath = join(imageOutDir, `${idx === 0 ? 'main' : `gallery-${idx}`}.webp`);
            await sharp(buffer).resize({ width: minWidth, height: minWidth, fit: 'inside', withoutEnlargement: true }).webp({ quality: 85 }).toFile(outPath);
          }
        }
      }
    } catch (error) {
      manifest.stats.failed += 1;
      if (verbose) console.log(`  Failed: ${pageUrl} - ${error.message}`);
    }
  }
}

writeFileSync(join(outDir, 'products.json'), JSON.stringify({ site, products: manifest.products }, null, 2));
writeFileSync(join(outDir, 'pipeline-report.json'), JSON.stringify(manifest, null, 2));
console.log(`Done: ${manifest.stats.passed}/${manifest.stats.total} products approved (${outDir})`);
console.log(`  Duplicate images rejected: ${manifest.stats.duplicateImagesRejected}`);
console.log(`  Generic images rejected: ${manifest.stats.genericImagesRejected}`);
console.log(`  Brand overlay rejected: ${manifest.stats.brandOverlayRejected}`);
console.log(`  Blurry images rejected: ${manifest.stats.blurryRejected}`);
