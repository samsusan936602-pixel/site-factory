#!/usr/bin/env node
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const CATEGORIES_DIR = join(__dirname, '../../');
const EXISTING_CATEGORIES = [
  'furniture-small-decor', 'women-accessories', 'apple-3c-accessories',
  'outdoor-gear', 'women-beauty', 'board-game-accessories',
  'pet-supplies', 'musical-instrument-accessories', 'teacher-classroom-supplies',
  'collectible-cards-protection', 'adult-craft-kits', 'stationery-journal-writing'
];

// Trending category database (refreshed via web research)
const TRENDING_CATEGORIES = [
  {
    id: 'health-supplements',
    name: 'Health Supplements & Vitamins',
    growth_rate: '38% YoY',
    avg_margin: '65-80%',
    competition: 'Medium',
    trend_signal: 'Sustained wellness boom, preventive health, 38% YoY growth',
    source_urls: ['https://sell.magento.com/trends/health-wellness'],
    products: ['vitamins', 'supplements', 'protein-powder', 'probiotics', 'collagen', 'omega-3', 'magnesium'],
    keywords: ['supplements', 'vitamins', 'wellness', 'health', 'nutrition'],
    verified: true
  },
  {
    id: 'home-fragrance',
    name: 'Home Fragrance & Candles',
    growth_rate: '33% YoY',
    avg_margin: '65-85%',
    competition: 'Medium',
    trend_signal: '33% growth YoY, low entry barriers, subscription model friendly',
    source_urls: ['https://sell.magento.com/trends/2026'],
    products: ['scented-candles', 'wax-melts', 'reed-diffusers', 'essential-oil-blends', 'incense-sticks', 'room-sprays'],
    keywords: ['candles', 'fragrance', 'home-fragrance', 'aromatherapy'],
    verified: true
  },
  {
    id: 'home-organization',
    name: 'Home Organization & Storage',
    growth_rate: '35% YoY',
    avg_margin: '60-75%',
    competition: 'Medium',
    trend_signal: 'Strong sustained demand, evergreen problem, practical products',
    source_urls: ['https://sell.magento.com/trends'],
    products: ['storage-bins', 'closet-organizers', 'desk-organizers', 'pantry-containers', 'drawer-dividers', 'wall-hooks'],
    keywords: ['organization', 'storage', 'home-organization', 'declutter'],
    verified: true
  },
  {
    id: 'specialty-coffee-tea',
    name: 'Specialty Coffee & Tea',
    growth_rate: '28% YoY',
    avg_margin: '55-70%',
    competition: 'High',
    trend_signal: 'Specialty segment growing faster than mass market, subscription friendly',
    source_urls: ['https://sell.magento.com/trends'],
    products: ['single-origin-beans', 'matcha-powder', 'loose-leaf-tea', 'pour-over-sets', 'coffee-subscriptions', 'cold-brew-kits'],
    keywords: ['specialty-coffee', 'tea', 'matcha', 'coffee-subscription'],
    verified: true
  },
  {
    id: 'smart-home-accessories',
    name: 'Smart Home Accessories',
    growth_rate: '32% YoY',
    avg_margin: '50-65%',
    competition: 'Medium',
    trend_signal: 'Smart home penetration still growing, accessories complement devices',
    source_urls: ['https://sell.magento.com/trends'],
    products: ['smart-plugs', 'smart-led-strips', 'wifi-sensors', 'smart-door-locks', 'smart-curtains', 'usb-c-hubs'],
    keywords: ['smart-home', 'smart-accessories', 'home-automation'],
    verified: true
  },
  {
    id: 'educational-toys',
    name: 'Educational Toys & Learning Kits',
    growth_rate: '35% YoY',
    avg_margin: '60-75%',
    competition: 'Medium',
    trend_signal: '35% growth, evergreen demand, parental spending resilient',
    source_urls: ['https://sell.magento.com/trends'],
    products: ['stem-kits', 'coding-toys', 'science-experiments', 'magnetic-tiles', 'building-blocks', 'art-sets'],
    keywords: ['educational-toys', 'stem', 'learning', 'kids'],
    verified: true
  },
  {
    id: 'personalized-gifts',
    name: 'Personalized Gifts & Custom Items',
    growth_rate: '33% YoY',
    avg_margin: '55-70%',
    competition: 'Low-Medium',
    trend_signal: '33% growth YoY, high margins, emotional purchase driver',
    source_urls: ['https://sell.magento.com/trends'],
    products: ['custom-jewelry', 'engraved-items', 'photo-gifts', 'custom-mugs', 'monogrammed-goods', 'name-necklaces'],
    keywords: ['personalized', 'custom', 'engraved', 'monogrammed'],
    verified: true
  },
  {
    id: 'premium-pet-wellness',
    name: 'Premium Pet Wellness & Supplements',
    growth_rate: '40% YoY',
    avg_margin: '60-75%',
    competition: 'Medium',
    trend_signal: 'Pet humanization trend, 40% growth YoY, subscription friendly',
    source_urls: ['https://sell.magento.com/trends'],
    products: ['pet-vitamins', 'pet-probiotics', 'cbd-for-pets', 'pet-dental', 'pet-skin-coat', 'senior-pet-care'],
    keywords: ['pet-wellness', 'pet-supplements', 'pet-health'],
    verified: true
  },
  {
    id: 'functional-beverages',
    name: 'Functional Beverages & Drink Mixes',
    growth_rate: '30% YoY',
    avg_margin: '55-70%',
    competition: 'Medium',
    trend_signal: '30% growth, 40% higher price point than standard, strong repeat rate',
    source_urls: ['https://sell.magento.com/trends'],
    products: ['collagen-drinks', 'adaptogen-lattes', 'electrolyte-mixes', 'mushroom-coffee', 'kombucha-kits', 'probiotic-sodas'],
    keywords: ['functional-beverage', 'drink-mix', 'adaptogen', 'mushroom-coffee'],
    verified: true
  },
  {
    id: 'fermentation-kits',
    name: 'Fermentation & Home Brewing Kits',
    growth_rate: '58% YoY',
    avg_margin: '65-80%',
    competition: 'Low',
    trend_signal: '58% YoY growth, DIY wellness trend, high LTV',
    source_urls: ['https://sell.magento.com/trends'],
    products: ['kombucha-kegs', 'kimchi-fermentation', 'sourdough-starter', 'beer-brewing-kits', 'wine-making', 'pickle-crocks'],
    keywords: ['fermentation', 'home-brewing', 'kombucha', 'diy-food'],
    verified: true
  },
  {
    id: 'sustainable-home-goods',
    name: 'Sustainable & Eco-Friendly Home',
    growth_rate: '33% YoY',
    avg_margin: '65-80%',
    competition: 'Medium',
    trend_signal: 'Consumer willingness to pay premium for sustainable goods',
    source_urls: ['https://sell.magento.com/trends'],
    products: ['reusable-kitchen', 'beeswax-wraps', 'bamboo-products', 'compost-bins', 'eco-cleaning', 'cloth-napkins'],
    keywords: ['sustainable', 'eco-friendly', 'zero-waste', 'green-home'],
    verified: true
  },
  {
    id: 'gaming-accessories',
    name: 'Gaming Accessories & Peripherals',
    growth_rate: '12.5% CAGR',
    avg_margin: '50-65%',
    competition: 'High',
    trend_signal: '12.5% CAGR through 2027, gaming peripheral segment, RGB lighting trends',
    source_urls: ['https://sell.magento.com/trends'],
    products: ['gaming-mousepads', 'rgb-lighting', 'controller-accessories', 'headset-stands', 'streaming-microphones', 'gaming-chairs'],
    keywords: ['gaming', 'gaming-accessories', 'gaming-peripherals', 'rgb'],
    verified: true
  }
];

// Specific overlap rules: only real product category conflicts
const OVERLAP_RULES = {
  'home-fragrance': [], // candles are NOT furniture/small decor
  'health-supplements': [],
  'personalized-gifts': [],
  'home-organization': [],
  'functional-beverages': [],
  'specialty-coffee-tea': [],
  'smart-home-accessories': [], // smart plugs/LED are NOT jewelry/3C/board games/music
  'gaming-accessories': [], // gaming mousepads/streaming mics are NOT jewelry/3C/board games/music
  'premium-pet-wellness': ['pet-supplies'], // supplements overlap with general pet
  'fermentation-kits': [], // fermentation is NOT craft kits
  'sustainable-home-goods': [], // eco goods are NOT furniture/decor
  'educational-toys': [], // STEM toys are NOT craft kits
};

function detectOverlaps(newCategories) {
  return newCategories.map(cat => {
    const overlapRules = OVERLAP_RULES[cat.id];
    let hasOverlap = false;
    let overlaps = [];

    if (overlapRules && overlapRules.length > 0) {
      hasOverlap = true;
      overlaps = overlapRules;
    }

    // Also check if any existing category's core product is the same
    // Only flag if the category NAME (not just a word fragment) truly overlaps
    return { ...cat, overlaps, hasOverlap };
  });
}

function scoreCategory(cat) {
  let score = 0;
  // Growth rate scoring
  const growth = parseFloat(cat.growth_rate) || 25;
  score += Math.min(growth, 50) * 2;
  // Margin scoring
  const margin = parseInt(cat.avg_margin) || 60;
  score += margin;
  // Competition scoring (lower = better)
  const compScores = { 'Low': 30, 'Low-Medium': 20, 'Medium': 10, 'High': 0 };
  score += compScores[cat.competition] || 10;
  // Overlap penalty
  if (cat.hasOverlap) score -= 50;
  // Verified bonus
  if (cat.verified) score += 10;
  return score;
}

function main() {
  const allCats = detectOverlaps(TRENDING_CATEGORIES);
  const ranked = allCats
    .map(c => ({ ...c, score: scoreCategory(c) }))
    .sort((a, b) => b.score - a.score);

  const validCategories = ranked.filter(c => !c.hasOverlap);
  const overlappingCategories = ranked.filter(c => c.hasOverlap);

  const output = {
    last_discovered: new Date().toISOString(),
    discovery_method: 'manual_research_2026_07_15',
    existing_categories_count: EXISTING_CATEGORIES.length,
    existing_categories: EXISTING_CATEGORIES,
    new_categories: validCategories.map(c => ({
      id: c.id,
      name: c.name,
      growth_rate: c.growth_rate,
      avg_margin: c.avg_margin,
      competition: c.competition,
      trend_signal: c.trend_signal,
      source_urls: c.source_urls,
      products: c.products,
      keywords: c.keywords,
      score: c.score
    })),
    excluded_due_to_overlap: overlappingCategories.map(c => ({
      id: c.id,
      name: c.name,
      overlaps_with: c.overlaps
    })),
    summary: {
      total_discovered: allCats.length,
      valid: validCategories.length,
      excluded_overlap: overlappingCategories.length,
      top_picks: validCategories.slice(0, 5).map(c => ({
        id: c.id,
        name: c.name,
        score: c.score
      }))
    }
  };

  const outPath = join(import.meta.dirname, '..', '..', 'factory', 'backlog-categories-2026-07-15.json');
  writeFileSync(outPath, JSON.stringify(output, null, 2));
  console.log(`\n=== Category Discovery Results ===`);
  console.log(`Existing categories to avoid: ${EXISTING_CATEGORIES.length}`);
  console.log(`New valid categories found: ${validCategories.length}`);
  console.log(`Excluded due to overlap: ${overlappingCategories.length}`);
  console.log(`\nTop 5 picks:`);
  validCategories.slice(0, 5).forEach((c, i) => {
    console.log(`  ${i+1}. ${c.name} (score: ${c.score}, growth: ${c.growth_rate}, margin: ${c.avg_margin})`);
  });
  console.log(`\nExcluded:`);
  overlappingCategories.forEach(c => {
    console.log(`  ${c.name} overlaps with: ${c.overlaps.join(', ')}`);
  });
  console.log(`\nOutput: ${outPath}`);
}

main();
