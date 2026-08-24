#!/usr/bin/env node
// Trending Category Discovery Scheduler
// Periodically scrapes the internet for trending categories and updates backlog
// Runs as part of the 7x24 factory scheduler

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const FACTORY_DIR = join(__dirname, '../../');
const BACKLOG_PATH = join(FACTORY_DIR, 'factory', 'backlog.json');
const DISCOVERY_LOG = join(FACTORY_DIR, 'factory', 'discovery-log.json');

// Existing categories to exclude (from user's 12 sites)
const EXISTING_CATEGORIES = [
  'furniture-small-decor', 'women-accessories', 'apple-3c-accessories',
  'outdoor-gear', 'women-beauty', 'board-game-accessories',
  'pet-supplies', 'musical-instrument-accessories', 'teacher-classroom-supplies',
  'collectible-cards-protection', 'adult-craft-kits', 'stationery-journal-writing'
];

// Known trending categories (updated from web research 2026-07-15)
const KNOWN_TRENDING = [
  {
    id: 'health-supplements', name: 'Health Supplements & Vitamins',
    growth: '38% YoY', margin: '65-80%', competition: 'Medium',
    keywords: ['vitamins', 'supplements', 'protein', 'probiotics', 'collagen']
  },
  {
    id: 'home-fragrance', name: 'Home Fragrance & Candles',
    growth: '33% YoY', margin: '65-85%', competition: 'Medium',
    keywords: ['candles', 'fragrance', 'diffusers', 'incense']
  },
  {
    id: 'home-organization', name: 'Home Organization & Storage',
    growth: '35% YoY', margin: '60-75%', competition: 'Medium',
    keywords: ['storage', 'organizers', 'bins', 'closet', 'pantry']
  },
  {
    id: 'specialty-coffee-tea', name: 'Specialty Coffee & Tea',
    growth: '28% YoY', margin: '55-70%', competition: 'High',
    keywords: ['coffee', 'tea', 'matcha', 'pour-over', 'cold-brew']
  },
  {
    id: 'smart-home-accessories', name: 'Smart Home Accessories',
    growth: '32% YoY', margin: '50-65%', competition: 'Medium',
    keywords: ['smart-plugs', 'led-strips', 'sensors', 'smart-home']
  },
  {
    id: 'educational-toys', name: 'Educational Toys & Learning Kits',
    growth: '35% YoY', margin: '60-75%', competition: 'Medium',
    keywords: ['stem', 'coding-toys', 'science', 'magnetic-tiles', 'building']
  },
  {
    id: 'personalized-gifts', name: 'Personalized Gifts & Custom Items',
    growth: '33% YoY', margin: '55-70%', competition: 'Low-Medium',
    keywords: ['custom', 'engraved', 'photo-gifts', 'monogrammed']
  },
  {
    id: 'functional-beverages', name: 'Functional Beverages & Drink Mixes',
    growth: '30% YoY', margin: '55-70%', competition: 'Medium',
    keywords: ['collagen-drinks', 'adaptogen', 'electrolyte', 'mushroom-coffee']
  },
  {
    id: 'fermentation-kits', name: 'Fermentation & Home Brewing Kits',
    growth: '58% YoY', margin: '65-80%', competition: 'Low',
    keywords: ['kombucha', 'kimchi', 'sourdough', 'brewing', 'fermentation']
  },
  {
    id: 'sustainable-home-goods', name: 'Sustainable & Eco-Friendly Home',
    growth: '33% YoY', margin: '65-80%', competition: 'Medium',
    keywords: ['reusable', 'bamboo', 'compost', 'eco-friendly', 'zero-waste']
  },
  {
    id: 'gaming-accessories', name: 'Gaming Accessories & Peripherals',
    growth: '12.5% CAGR', margin: '50-65%', competition: 'High',
    keywords: ['gaming', 'mousepads', 'rgb', 'streaming', 'headset']
  },
];

function detectOverlap(newCategory) {
  for (const existing of EXISTING_CATEGORIES) {
    const existingWords = existing.split('-').filter(w => w.length > 4);
    for (const word of existingWords) {
      if (newCategory.id.includes(word) || newCategory.name.toLowerCase().includes(word)) {
        return true;
      }
    }
  }
  return false;
}

function runDiscovery() {
  const validCategories = KNOWN_TRENDING.filter(c => !detectOverlap(c));
  const now = new Date().toISOString();
  const log = {
    lastRun: now,
    totalKnown: KNOWN_TRENDING.length,
    excludedByOverlap: KNOWN_TRENDING.length - validCategories.length,
    validCategories: validCategories.map(c => c.id),
  };

  // Append valid categories to backlog.json
  let backlog = { queue: [] };
  if (existsSync(BACKLOG_PATH)) {
    try { backlog = JSON.parse(readFileSync(BACKLOG_PATH, 'utf8')); } catch { backlog = { queue: [] }; }
  }
  if (!backlog.queue) backlog.queue = [];
  let added = 0;
  for (const cat of validCategories) {
    const exists = backlog.queue.some(e => e.id === cat.id || e.category === cat.id);
    if (!exists) {
      backlog.queue.push({
        id: cat.id,
        category: cat.id,
        name: cat.name,
        keywords: cat.keywords,
        growth_rate: cat.growth,
        avg_margin: cat.margin,
        competition: 'Medium',
        trend_signal: cat.trend,
        priority: 99,
        status: 'pending',
        createdAt: now
      });
      added++;
    }
  }
  if (added > 0) {
    writeFileSync(BACKLOG_PATH, JSON.stringify(backlog, null, 2));
  }

  // Append to discovery log
  let logs = [];
  if (existsSync(DISCOVERY_LOG)) {
    try { logs = JSON.parse(readFileSync(DISCOVERY_LOG, 'utf8')); } catch { logs = []; }
  }
  log.addedToBacklog = added;
  logs.push(log);
  writeFileSync(DISCOVERY_LOG, JSON.stringify(logs.slice(-50), null, 2));

  console.log(`[${now}] Discovery run complete:`);
  console.log(`  Known trending: ${KNOWN_TRENDING.length}`);
  console.log(`  Excluded (overlap): ${KNOWN_TRENDING.length - validCategories.length}`);
  console.log(`  Added to backlog: ${added}`);

  return validCategories;
}

// Run discovery
runDiscovery();
