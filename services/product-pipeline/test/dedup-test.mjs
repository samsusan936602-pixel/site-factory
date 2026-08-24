#!/usr/bin/env node
// Test: Image dedup, generic filtering, image-product matching
// Creates mock scenarios to verify all 5 gate checks work

import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const TEST_DIR = join(__dirname, '..', 'out', 'dedup-test');
if (existsSync(TEST_DIR)) rmSync(TEST_DIR, { recursive: true });
mkdirSync(TEST_DIR, { recursive: true });

let passed = 0;
let failed = 0;

function assert(condition, msg) {
  if (condition) { passed++; console.log(`  ✓ ${msg}`); }
  else { failed++; console.error(`  ✗ ${msg}`); }
}

// ─── Test 1: Perceptual hash dedup ──────────────────────────────
console.log('\n=== Test 1: Perceptual Hash Dedup ===');

async function computeImageHash(buffer) {
  // dhash: compare adjacent pixels (9x8 greyscale)
  const resized = await sharp(buffer)
    .resize(9, 8, { fit: 'fill' })
    .greyscale()
    .raw()
    .toBuffer();
  let bits = '';
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const idx = row * 9 + col;
      bits += resized[idx] < resized[idx + 1] ? '1' : '0';
    }
  }
  return createHash('md5').update(bits).digest('hex');
}

// Create 3 test images using SVG (distinct shapes): 2 identical, 1 different
const redSvg = `<svg width="100" height="100" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="100" fill="rgb(200,30,30)"/><circle cx="50" cy="50" r="30" fill="rgb(255,80,80)"/></svg>`;
const blueSvg = `<svg width="100" height="100" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="100" fill="rgb(30,30,200)"/><circle cx="20" cy="20" r="25" fill="rgb(80,80,255)"/></svg>`;

const redSquare = await sharp(Buffer.from(redSvg)).png().toBuffer();
const redSquareCopy = await sharp(Buffer.from(redSvg)).png().toBuffer();
const blueSquare = await sharp(Buffer.from(blueSvg)).png().toBuffer();

const hash1 = await computeImageHash(redSquare);
const hash2 = await computeImageHash(redSquareCopy);
const hash3 = await computeImageHash(blueSquare);

assert(hash1 === hash2, 'Identical images produce same hash');
assert(hash1 !== hash3, 'Different images produce different hash');
console.log(`  Hash red:   ${hash1}`);
console.log(`  Hash red2:  ${hash2}`);
console.log(`  Hash blue:  ${hash3}`);

// ─── Test 2: Generic image filtering ────────────────────────────
console.log('\n=== Test 2: Generic Image Filtering ===');

function isGenericImage(filename) {
  const genericPatterns = [
    /banner/i, /hero/i, /background/i, /bg\./i, /logo/i, /icon/i,
    /header/i, /footer/i, /slider/i, /carousel/i, /placeholder/i,
    /default/i, /avatar/i, /profile/i, /storefront/i, /shop/i,
    /about/i, /contact/i, /shipping/i, /payment/i
  ];
  return genericPatterns.some(p => p.test(filename));
}

assert(isGenericImage('banner.jpg'), 'banner.jpg is generic');
assert(isGenericImage('hero-image.png'), 'hero-image.png is generic');
assert(isGenericImage('logo.svg'), 'logo.svg is generic');
assert(isGenericImage('product-background.webp'), 'product-background.webp is generic');
assert(isGenericImage('storefront.jpg'), 'storefront.jpg is generic');
assert(!isGenericImage('bookplate-collection-box.jpg'), 'bookplate-collection-box.jpg is NOT generic');
assert(!isGenericImage('wireless-mouse-main.png'), 'wireless-mouse-main.png is NOT generic');
assert(!isGenericImage('vitamin-c-1000mg.webp'), 'vitamin-c-1000mg.webp is NOT generic');

// ─── Test 3: Image-Product name matching ────────────────────────
console.log('\n=== Test 3: Image-Product Name Matching ===');

function imageMatchesProductTitle(imageUrl, productTitle) {
  try {
    const filename = imageUrl.split('/').pop().toLowerCase().replace(/\.(jpg|jpeg|png|webp|gif|svg)$/i, '');
    const titleWords = productTitle.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(w => w.length > 2);
    const matches = titleWords.filter(w => filename.includes(w));
    return matches.length >= 1;
  } catch {
    return false;
  }
}

assert(imageMatchesProductTitle('https://img.com/bookplate-collection-box-main.jpg', 'Bookplate Collection Box'), 'bookplate matches bookplate-collection-box');
assert(imageMatchesProductTitle('https://img.com/vitamin-c-supplement.webp', 'Vitamin C Supplement'), 'vitamin matches vitamin-c-supplement');
assert(!imageMatchesProductTitle('https://img.com/library-bookshelf.jpg', 'Bookplate Collection Box'), 'library-bookshelf does NOT match Bookplate Collection Box');
assert(!imageMatchesProductTitle('https://img.com/stacked-books.jpg', 'Bookplate Magnet Set'), 'stacked-books does NOT match Bookplate Magnet Set');

// ─── Test 4: Aspect ratio check ─────────────────────────────────
console.log('\n=== Test 4: Aspect Ratio Check ===');

function checkAspectRatio(width, height) {
  const ratio = width / height;
  return ratio > 0.5 && ratio < 2.0;
}

assert(checkAspectRatio(800, 800), '1:1 square passes');
assert(checkAspectRatio(1200, 800), '3:2 landscape passes');
assert(checkAspectRatio(800, 1200), '2:3 portrait passes');
assert(!checkAspectRatio(3000, 500), '6:1 banner fails');
assert(!checkAspectRatio(500, 3000), '1:6 tall fails');

// ─── Test 5: Full dedup simulation ──────────────────────────────
console.log('\n=== Test 5: Full Dedup Simulation ===');

// Simulate 4 products, 2 share the same image
const products = [
  { id: 'P1', title: 'Bookplate Collection Box', images: ['https://img.com/bookplate-box.jpg'] },
  { id: 'P2', title: 'Bookplate Magnet Set', images: ['https://img.com/bookplate-box.jpg'] },  // SAME image as P1!
  { id: 'P3', title: 'Bookplate Label Maker', images: ['https://img.com/label-maker.jpg'] },
  { id: 'P4', title: 'Bookplate Markers', images: ['https://img.com/markers.jpg'] },
];

// Simulate the dedup logic
const globalHashes = new Map();
const results = [];

for (const product of products) {
  const approved = [];
  for (const imgUrl of product.images) {
    // Simulate hash computation (in real code this uses sharp)
    const hash = createHash('md5').update(imgUrl).digest('hex');

    // Check global dedup
    if (globalHashes.has(hash)) {
      const existing = globalHashes.get(hash);
      if (existing !== product.id) {
        results.push({ productId: product.id, imgUrl, reason: 'DUPLICATE_REJECTED', assignedTo: existing });
        continue;
      }
    }

    // Check generic
    const filename = imgUrl.split('/').pop();
    if (isGenericImage(filename)) {
      results.push({ productId: product.id, imgUrl, reason: 'GENERIC_REJECTED' });
      continue;
    }

    // Check name match
    const nameMatch = imageMatchesProductTitle(imgUrl, product.title);
    if (!nameMatch) {
      results.push({ productId: product.id, imgUrl, reason: 'NO_NAME_MATCH' });
      continue;
    }

    // Approved
    globalHashes.set(hash, product.id);
    approved.push(imgUrl);
    results.push({ productId: product.id, imgUrl, reason: 'APPROVED' });
  }
}

const p1Result = results.find(r => r.productId === 'P1' && r.reason === 'APPROVED');
const p2Result = results.find(r => r.productId === 'P2' && r.reason === 'DUPLICATE_REJECTED');
const p3Result = results.find(r => r.productId === 'P3' && r.reason === 'APPROVED');
const p4Result = results.find(r => r.productId === 'P4' && r.reason === 'APPROVED');

assert(p1Result !== undefined, 'P1 (Bookplate Box) gets its image APPROVED');
assert(p2Result !== undefined, 'P2 (Bookplate Magnet) gets DUPLICATE_REJECTED for same image');
assert(p3Result !== undefined, 'P3 (Label Maker) gets its image APPROVED');
assert(p4Result !== undefined, 'P4 (Markers) gets its image APPROVED');

console.log('\n  Dedup results:');
for (const r of results) {
  const icon = r.reason === 'APPROVED' ? '✓' : '✗';
  console.log(`    ${icon} ${r.productId}: ${r.reason}${r.assignedTo ? ` (belongs to ${r.assignedTo})` : ''}`);
}

// ─── Test 6: Create actual image files to verify sharp works ────
console.log('\n=== Test 6: Sharp Image Processing ===');

const testImages = [
  { name: 'product-a', svg: `<svg width="1200" height="1200" xmlns="http://www.w3.org/2000/svg"><rect width="1200" height="1200" fill="rgb(200,30,30)"/><circle cx="600" cy="600" r="300" fill="rgb(255,80,80)"/></svg>` },
  { name: 'product-b', svg: `<svg width="1200" height="1200" xmlns="http://www.w3.org/2000/svg"><rect width="1200" height="1200" fill="rgb(30,30,200)"/><circle cx="300" cy="300" r="250" fill="rgb(80,80,255)"/></svg>` },
];

for (const img of testImages) {
  const buffer = await sharp(Buffer.from(img.svg)).webp({ quality: 85 }).toFile(join(TEST_DIR, `${img.name}.webp`));

  const metadata = await sharp(join(TEST_DIR, `${img.name}.webp`)).metadata();
  assert(metadata.width >= 800, `${img.name}.webp: width ${metadata.width} >= 800`);
  assert(metadata.format === 'webp', `${img.name}.webp: format is webp`);
}

// Compute hash of actual files
const hashA = await computeImageHash(readFileSync(join(TEST_DIR, 'product-a.webp')));
const hashB = await computeImageHash(readFileSync(join(TEST_DIR, 'product-b.webp')));
assert(hashA !== hashB, 'Different colored images produce different hashes after webp conversion');

// ─── Summary ────────────────────────────────────────────────────
console.log(`\n${'='.repeat(50)}`);
console.log(`Results: ${passed} passed, ${failed} failed out of ${passed + failed} total`);
console.log(`${'='.repeat(50)}`);

if (failed > 0) process.exit(1);
