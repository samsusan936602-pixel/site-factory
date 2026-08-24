// Auto Design Engine v2 — High-quality design generation matching existing site standards
// Variable fonts, named tokens, glassmorphism, scroll animations, sophisticated gradients

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

// ─── HIGH-QUALITY DESIGN PROFILES ──────────────────────────────────
// Each profile uses: variable fonts, named tokens, glassmorphism, scroll animations
const CATEGORY_DESIGN_PROFILES = {
  'health-supplements': {
    name: 'Health Supplements & Vitamins',
    moods: ['vital', 'clean', 'trustworthy'],
    palettes: [
      {
        name: 'Emerald Vitality',
        tokens: {
          '--paper': '#FAFDF7', '--ink': '#1A2E1A', '--primary': '#2E7D32', '--accent': '#66BB6A',
          '--lavender': '#E8F5E9', '--peach': '#C8E6C9', '--chartreuse': '#81C784',
          '--surface': '#FFFFFF', '--surface-elevated': '#F1F8E9', '--border': '#C8E6C9',
          '--glow': 'rgba(46,125,50,0.12)', '--glow-strong': 'rgba(46,125,50,0.25)',
        },
      },
      {
        name: 'Ocean Trust',
        tokens: {
          '--paper': '#F0F7FF', '--ink': '#0D1B2A', '--primary': '#1565C0', '--accent': '#42A5F5',
          '--lavender': '#E3F2FD', '--peach': '#BBDEFB', '--chartreuse': '#64B5F6',
          '--surface': '#FFFFFF', '--surface-elevated': '#E3F2FD', '--border': '#BBDEFB',
          '--glow': 'rgba(21,101,192,0.12)', '--glow-strong': 'rgba(21,101,192,0.25)',
        },
      },
      {
        name: 'Warm Supplement',
        tokens: {
          '--paper': '#FFF8E1', '--ink': '#3E2723', '--primary': '#E65100', '--accent': '#FF9800',
          '--lavender': '#FFF3E0', '--peach': '#FFE0B2', '--chartreuse': '#FFB74D',
          '--surface': '#FFFFFF', '--surface-elevated': '#FFF8E1', '--border': '#FFE0B2',
          '--glow': 'rgba(230,81,0,0.12)', '--glow-strong': 'rgba(230,81,0,0.25)',
        },
      },
    ],
    fonts: [
      { display: 'Fraunces', body: 'Archivo', axes: 'opsz,wght' },
      { display: 'Cormorant Garamond', body: 'Manrope', axes: 'wght' },
      { display: 'DM Serif Display', body: 'Inter', axes: 'wght' },
    ],
    layouts: ['editorial-scroll', 'hero-centric', 'grid-showcase'],
    navModes: ['top-bar', 'hamburger'],
    cardStyles: ['glass', 'elevated', 'minimal'],
    spacing: 'airy',
  },
  'home-fragrance': {
    name: 'Home Fragrance & Candles',
    moods: ['aromatic', 'warm', 'cozy'],
    palettes: [
      {
        name: 'Amber Glow',
        tokens: {
          '--paper': '#FFF8E1', '--ink': '#3E2723', '--primary': '#BF360C', '--accent': '#FF8F00',
          '--lavender': '#FFF3E0', '--peach': '#FFE0B2', '--chartreuse': '#FFB74D',
          '--surface': '#FFFBF5', '--surface-elevated': '#FFF8E1', '--border': '#FFE0B2',
          '--glow': 'rgba(191,54,12,0.12)', '--glow-strong': 'rgba(191,54,12,0.25)',
        },
      },
      {
        name: 'Lavender Mist',
        tokens: {
          '--paper': '#F3E5F5', '--ink': '#1A0A2E', '--primary': '#7B1FA2', '--accent': '#CE93D8',
          '--lavender': '#E1BEE7', '--peach': '#F3E5F5', '--chartreuse': '#BA68C8',
          '--surface': '#FFFFFF', '--surface-elevated': '#F3E5F5', '--border': '#E1BEE7',
          '--glow': 'rgba(123,31,162,0.12)', '--glow-strong': 'rgba(123,31,162,0.25)',
        },
      },
      {
        name: 'Forest Pine',
        tokens: {
          '--paper': '#F0F4F0', '--ink': '#1B3A1B', '--primary': '#2E5339', '--accent': '#66BB6A',
          '--lavender': '#E8F5E9', '--peach': '#C8E6C9', '--chartreuse': '#81C784',
          '--surface': '#FAFDF7', '--surface-elevated': '#E8F5E9', '--border': '#C8E6C9',
          '--glow': 'rgba(46,83,57,0.12)', '--glow-strong': 'rgba(46,83,57,0.25)',
        },
      },
    ],
    fonts: [
      { display: 'Cormorant Garamond', body: 'Manrope', axes: 'wght' },
      { display: 'Fraunces', body: 'Archivo', axes: 'opsz,wght' },
      { display: 'Playfair Display', body: 'Source Sans 3', axes: 'wght' },
    ],
    layouts: ['editorial-scroll', 'hero-centric', 'grid-showcase'],
    navModes: ['top-bar', 'hamburger'],
    cardStyles: ['glass', 'editorial', 'minimal'],
    spacing: 'airy',
  },
  'home-organization': {
    name: 'Home Organization & Storage',
    moods: ['tidy', 'efficient', 'calm'],
    palettes: [
      {
        name: 'Pure White',
        tokens: {
          '--paper': '#FAFAFA', '--ink': '#1A1A1A', '--primary': '#212121', '--accent': '#757575',
          '--lavender': '#F5F5F5', '--peach': '#EEEEEE', '--chartreuse': '#E0E0E0',
          '--surface': '#FFFFFF', '--surface-elevated': '#F5F5F5', '--border': '#EEEEEE',
          '--glow': 'rgba(33,33,33,0.08)', '--glow-strong': 'rgba(33,33,33,0.18)',
        },
      },
      {
        name: 'Soft Sage',
        tokens: {
          '--paper': '#F1F8E9', '--ink': '#1A2E1A', '--primary': '#558B2F', '--accent': '#8BC34A',
          '--lavender': '#DCEDC8', '--peach': '#C5E1A5', '--chartreuse': '#AED581',
          '--surface': '#FFFFFF', '--surface-elevated': '#F1F8E9', '--border': '#DCEDC8',
          '--glow': 'rgba(85,139,47,0.12)', '--glow-strong': 'rgba(85,139,47,0.25)',
        },
      },
      {
        name: 'Sky Blue',
        tokens: {
          '--paper': '#E3F2FD', '--ink': '#0D1B2A', '--primary': '#1976D2', '--accent': '#64B5F6',
          '--lavender': '#BBDEFB', '--peach': '#90CAF9', '--chartreuse': '#42A5F5',
          '--surface': '#FFFFFF', '--surface-elevated': '#E3F2FD', '--border': '#BBDEFB',
          '--glow': 'rgba(25,118,210,0.12)', '--glow-strong': 'rgba(25,118,210,0.25)',
        },
      },
    ],
    fonts: [
      { display: 'Space Grotesk', body: 'Inter', axes: 'wght' },
      { display: 'Outfit', body: 'DM Sans', axes: 'wght' },
      { display: 'Plus Jakarta Sans', body: 'Nunito Sans', axes: 'wght' },
    ],
    layouts: ['grid-showcase', 'editorial-scroll', 'hero-centric'],
    navModes: ['top-bar', 'sidebar'],
    cardStyles: ['minimal', 'glass', 'elevated'],
    spacing: 'standard',
  },
  'specialty-coffee-tea': {
    name: 'Specialty Coffee & Tea',
    moods: ['artisanal', 'warm', 'focused'],
    palettes: [
      {
        name: 'Roast Dark',
        tokens: {
          '--paper': '#1A1410', '--ink': '#F5E6D3', '--primary': '#D4A574', '--accent': '#8B6914',
          '--lavender': '#2C2218', '--peach': '#3D3024', '--chartreuse': '#C49A6C',
          '--surface': '#241C14', '--surface-elevated': '#2C2218', '--border': '#3D3024',
          '--glow': 'rgba(212,165,116,0.15)', '--glow-strong': 'rgba(212,165,116,0.30)',
        },
      },
      {
        name: 'Matcha Zen',
        tokens: {
          '--paper': '#F1F8E9', '--ink': '#1A2E1A', '--primary': '#558B2F', '--accent': '#8BC34A',
          '--lavender': '#DCEDC8', '--peach': '#C5E1A5', '--chartreuse': '#AED581',
          '--surface': '#FAFDF7', '--surface-elevated': '#F1F8E9', '--border': '#DCEDC8',
          '--glow': 'rgba(85,139,47,0.12)', '--glow-strong': 'rgba(85,139,47,0.25)',
        },
      },
      {
        name: 'Tea Ceremony',
        tokens: {
          '--paper': '#FFF8E1', '--ink': '#3E2723', '--primary': '#795548', '--accent': '#A1887F',
          '--lavender': '#EFEBE9', '--peach': '#D7CCC8', '--chartreuse': '#BCAAA4',
          '--surface': '#FFFFFF', '--surface-elevated': '#FFF8E1', '--border': '#D7CCC8',
          '--glow': 'rgba(121,85,72,0.12)', '--glow-strong': 'rgba(121,85,72,0.25)',
        },
      },
    ],
    fonts: [
      { display: 'Fraunces', body: 'Archivo', axes: 'opsz,wght' },
      { display: 'DM Serif Display', body: 'Inter', axes: 'wght' },
      { display: 'Cormorant Garamond', body: 'Manrope', axes: 'wght' },
    ],
    layouts: ['editorial-scroll', 'hero-centric', 'grid-showcase'],
    navModes: ['top-bar', 'hamburger'],
    cardStyles: ['editorial', 'glass', 'minimal'],
    spacing: 'airy',
  },
  'smart-home-accessories': {
    name: 'Smart Home Accessories',
    moods: ['futuristic', 'minimal', 'connected'],
    palettes: [
      {
        name: 'Neon Circuit',
        tokens: {
          '--paper': '#0A0A0F', '--ink': '#E0E0E0', '--primary': '#00BCD4', '--accent': '#00E5FF',
          '--lavender': '#1A1A2E', '--peach': '#16213E', '--chartreuse': '#0F3460',
          '--surface': '#12121A', '--surface-elevated': '#1A1A2E', '--border': '#2A2A3A',
          '--glow': 'rgba(0,188,212,0.15)', '--glow-strong': 'rgba(0,188,212,0.30)',
        },
      },
      {
        name: 'Soft Tech',
        tokens: {
          '--paper': '#F5F5F5', '--ink': '#1A1A1A', '--primary': '#37474F', '--accent': '#26A69A',
          '--lavender': '#ECEFF1', '--peach': '#CFD8DC', '--chartreuse': '#B0BEC5',
          '--surface': '#FFFFFF', '--surface-elevated': '#F5F5F5', '--border': '#ECEFF1',
          '--glow': 'rgba(38,166,154,0.12)', '--glow-strong': 'rgba(38,166,154,0.25)',
        },
      },
      {
        name: 'Purple Haze',
        tokens: {
          '--paper': '#1A0A2E', '--ink': '#E0D0F0', '--primary': '#7C4DFF', '--accent': '#B388FF',
          '--lavender': '#2A1A3E', '--peach': '#3A2A4E', '--chartreuse': '#9575CD',
          '--surface': '#1E0E32', '--surface-elevated': '#2A1A3E', '--border': '#3A2A4E',
          '--glow': 'rgba(124,77,255,0.15)', '--glow-strong': 'rgba(124,77,255,0.30)',
        },
      },
    ],
    fonts: [
      { display: 'Space Grotesk', body: 'Inter', axes: 'wght' },
      { display: 'Outfit', body: 'DM Sans', axes: 'wght' },
      { display: 'Plus Jakarta Sans', body: 'Nunito Sans', axes: 'wght' },
    ],
    layouts: ['hero-centric', 'grid-showcase', 'editorial-scroll'],
    navModes: ['top-bar', 'hamburger'],
    cardStyles: ['glass', 'elevated', 'minimal'],
    spacing: 'standard',
  },
  'educational-toys': {
    name: 'Educational Toys & Learning Kits',
    moods: ['playful', 'bright', 'creative'],
    palettes: [
      {
        name: 'Primary Play',
        tokens: {
          '--paper': '#FFFDE7', '--ink': '#1A237E', '--primary': '#3F51B5', '--accent': '#FF9800',
          '--lavender': '#E8EAF6', '--peach': '#C5CAE9', '--chartreuse': '#9FA8DA',
          '--surface': '#FFFFFF', '--surface-elevated': '#FFFDE7', '--border': '#C5CAE9',
          '--glow': 'rgba(63,81,181,0.12)', '--glow-strong': 'rgba(63,81,181,0.25)',
        },
      },
      {
        name: 'Rainbow Bright',
        tokens: {
          '--paper': '#FFF8E1', '--ink': '#3E2723', '--primary': '#F44336', '--accent': '#4CAF50',
          '--lavender': '#FFF3E0', '--peach': '#FFE0B2', '--chartreuse': '#FFCC80',
          '--surface': '#FFFFFF', '--surface-elevated': '#FFF8E1', '--border': '#FFE0B2',
          '--glow': 'rgba(244,67,54,0.12)', '--glow-strong': 'rgba(244,67,54,0.25)',
        },
      },
      {
        name: 'Nature Explorer',
        tokens: {
          '--paper': '#E8F5E9', '--ink': '#1B3A1B', '--primary': '#2E7D32', '--accent': '#FF9800',
          '--lavender': '#C8E6C9', '--peach': '#A5D6A7', '--chartreuse': '#81C784',
          '--surface': '#FFFFFF', '--surface-elevated': '#E8F5E9', '--border': '#C8E6C9',
          '--glow': 'rgba(46,125,50,0.12)', '--glow-strong': 'rgba(46,125,50,0.25)',
        },
      },
    ],
    fonts: [
      { display: 'Fredoka', body: 'Quicksand', axes: 'wght' },
      { display: 'Nunito', body: 'Open Sans', axes: 'wght' },
      { display: 'Baloo 2', body: 'Lato', axes: 'wght' },
    ],
    layouts: ['grid-showcase', 'hero-centric', 'editorial-scroll'],
    navModes: ['top-bar', 'hamburger'],
    cardStyles: ['rounded', 'glass', 'elevated'],
    spacing: 'comfortable',
  },
  'personalized-gifts': {
    name: 'Personalized Gifts & Custom Items',
    moods: ['emotional', 'premium', 'memorable'],
    palettes: [
      {
        name: 'Rose Gold',
        tokens: {
          '--paper': '#FFF5F5', '--ink': '#2C1A1A', '--primary': '#AD1457', '--accent': '#F48FB1',
          '--lavender': '#FCE4EC', '--peach': '#F8BBD0', '--chartreuse': '#F48FB1',
          '--surface': '#FFFFFF', '--surface-elevated': '#FFF5F5', '--border': '#F8BBD0',
          '--glow': 'rgba(173,20,87,0.12)', '--glow-strong': 'rgba(173,20,87,0.25)',
        },
      },
      {
        name: 'Midnight Luxe',
        tokens: {
          '--paper': '#1A1A2E', '--ink': '#E0E0E0', '--primary': '#D4AF37', '--accent': '#FFD54F',
          '--lavender': '#16213E', '--peach': '#0F3460', '--chartreuse': '#C9B037',
          '--surface': '#16213E', '--surface-elevated': '#1A1A2E', '--border': '#2A2A4A',
          '--glow': 'rgba(212,175,55,0.15)', '--glow-strong': 'rgba(212,175,55,0.30)',
        },
      },
      {
        name: 'Warm Ivory',
        tokens: {
          '--paper': '#FFFDE7', '--ink': '#3E2723', '--primary': '#5D4037', '--accent': '#A1887F',
          '--lavender': '#EFEBE9', '--peach': '#D7CCC8', '--chartreuse': '#BCAAA4',
          '--surface': '#FFFFFF', '--surface-elevated': '#FFFDE7', '--border': '#D7CCC8',
          '--glow': 'rgba(93,64,55,0.12)', '--glow-strong': 'rgba(93,64,55,0.25)',
        },
      },
    ],
    fonts: [
      { display: 'Fraunces', body: 'Archivo', axes: 'opsz,wght' },
      { display: 'Cormorant Garamond', body: 'Manrope', axes: 'wght' },
      { display: 'Playfair Display', body: 'Source Sans 3', axes: 'wght' },
    ],
    layouts: ['editorial-scroll', 'hero-centric', 'grid-showcase'],
    navModes: ['top-bar', 'hamburger'],
    cardStyles: ['editorial', 'glass', 'minimal'],
    spacing: 'airy',
  },
  'functional-beverages': {
    name: 'Functional Beverages & Drink Mixes',
    moods: ['energizing', 'vibrant', 'healthy'],
    palettes: [
      {
        name: 'Citrus Burst',
        tokens: {
          '--paper': '#FFFDE7', '--ink': '#1A237E', '--primary': '#FF6F00', '--accent': '#FFAB00',
          '--lavender': '#FFF8E1', '--peach': '#FFECB3', '--chartreuse': '#FFD54F',
          '--surface': '#FFFFFF', '--surface-elevated': '#FFFDE7', '--border': '#FFECB3',
          '--glow': 'rgba(255,111,0,0.12)', '--glow-strong': 'rgba(255,111,0,0.25)',
        },
      },
      {
        name: 'Berry Boost',
        tokens: {
          '--paper': '#F3E5F5', '--ink': '#1A0A2E', '--primary': '#7B1FA2', '--accent': '#CE93D8',
          '--lavender': '#E1BEE7', '--peach': '#F3E5F5', '--chartreuse': '#BA68C8',
          '--surface': '#FFFFFF', '--surface-elevated': '#F3E5F5', '--border': '#E1BEE7',
          '--glow': 'rgba(123,31,162,0.12)', '--glow-strong': 'rgba(123,31,162,0.25)',
        },
      },
      {
        name: 'Green Power',
        tokens: {
          '--paper': '#E8F5E9', '--ink': '#1B3A1B', '--primary': '#388E3C', '--accent': '#66BB6A',
          '--lavender': '#C8E6C9', '--peach': '#A5D6A7', '--chartreuse': '#81C784',
          '--surface': '#FFFFFF', '--surface-elevated': '#E8F5E9', '--border': '#C8E6C9',
          '--glow': 'rgba(56,142,60,0.12)', '--glow-strong': 'rgba(56,142,60,0.25)',
        },
      },
    ],
    fonts: [
      { display: 'Fraunces', body: 'Archivo', axes: 'opsz,wght' },
      { display: 'DM Serif Display', body: 'Inter', axes: 'wght' },
      { display: 'Space Grotesk', body: 'DM Sans', axes: 'wght' },
    ],
    layouts: ['hero-centric', 'grid-showcase', 'editorial-scroll'],
    navModes: ['top-bar', 'hamburger'],
    cardStyles: ['glass', 'elevated', 'rounded'],
    spacing: 'comfortable',
  },
  'fermentation-kits': {
    name: 'Fermentation & Home Brewing Kits',
    moods: ['artisanal', 'rustic', 'experimental'],
    palettes: [
      {
        name: 'Kombucha',
        tokens: {
          '--paper': '#FFF8E1', '--ink': '#3E2723', '--primary': '#E65100', '--accent': '#FF9800',
          '--lavender': '#FFF3E0', '--peach': '#FFE0B2', '--chartreuse': '#FFB74D',
          '--surface': '#FFFBF5', '--surface-elevated': '#FFF8E1', '--border': '#FFE0B2',
          '--glow': 'rgba(230,81,0,0.12)', '--glow-strong': 'rgba(230,81,0,0.25)',
        },
      },
      {
        name: 'Brewery',
        tokens: {
          '--paper': '#F5F0E8', '--ink': '#2C1810', '--primary': '#5D4037', '--accent': '#8D6E63',
          '--lavender': '#EFEBE9', '--peach': '#D7CCC8', '--chartreuse': '#BCAAA4',
          '--surface': '#FFF8F0', '--surface-elevated': '#F5F0E8', '--border': '#D7CCC8',
          '--glow': 'rgba(93,64,55,0.12)', '--glow-strong': 'rgba(93,64,55,0.25)',
        },
      },
      {
        name: 'Ferment Green',
        tokens: {
          '--paper': '#F0F4F0', '--ink': '#1B3A1B', '--primary': '#2E7D32', '--accent': '#66BB6A',
          '--lavender': '#E8F5E9', '--peach': '#C8E6C9', '--chartreuse': '#81C784',
          '--surface': '#FAFDF7', '--surface-elevated': '#E8F5E9', '--border': '#C8E6C9',
          '--glow': 'rgba(46,125,50,0.12)', '--glow-strong': 'rgba(46,125,50,0.25)',
        },
      },
    ],
    fonts: [
      { display: 'Fraunces', body: 'Archivo', axes: 'opsz,wght' },
      { display: 'Cormorant Garamond', body: 'Manrope', axes: 'wght' },
      { display: 'DM Serif Display', body: 'Inter', axes: 'wght' },
    ],
    layouts: ['editorial-scroll', 'hero-centric', 'grid-showcase'],
    navModes: ['top-bar', 'hamburger'],
    cardStyles: ['editorial', 'glass', 'minimal'],
    spacing: 'airy',
  },
  'sustainable-home-goods': {
    name: 'Sustainable & Eco-Friendly Home',
    moods: ['earth-conscious', 'organic', 'gentle'],
    palettes: [
      {
        name: 'Earth Tone',
        tokens: {
          '--paper': '#F5F0E8', '--ink': '#2C1810', '--primary': '#5D4037', '--accent': '#8D6E63',
          '--lavender': '#EFEBE9', '--peach': '#D7CCC8', '--chartreuse': '#BCAAA4',
          '--surface': '#FFF8F0', '--surface-elevated': '#F5F0E8', '--border': '#D7CCC8',
          '--glow': 'rgba(93,64,55,0.12)', '--glow-strong': 'rgba(93,64,55,0.25)',
        },
      },
      {
        name: 'Forest Fresh',
        tokens: {
          '--paper': '#E8F5E9', '--ink': '#1B3A1B', '--primary': '#2E7D32', '--accent': '#66BB6A',
          '--lavender': '#C8E6C9', '--peach': '#A5D6A7', '--chartreuse': '#81C784',
          '--surface': '#FFFFFF', '--surface-elevated': '#E8F5E9', '--border': '#C8E6C9',
          '--glow': 'rgba(46,125,50,0.12)', '--glow-strong': 'rgba(46,125,50,0.25)',
        },
      },
      {
        name: 'Ocean Blue',
        tokens: {
          '--paper': '#E3F2FD', '--ink': '#0D1B2A', '--primary': '#1565C0', '--accent': '#42A5F5',
          '--lavender': '#BBDEFB', '--peach': '#90CAF9', '--chartreuse': '#64B5F6',
          '--surface': '#FFFFFF', '--surface-elevated': '#E3F2FD', '--border': '#BBDEFB',
          '--glow': 'rgba(21,101,192,0.12)', '--glow-strong': 'rgba(21,101,192,0.25)',
        },
      },
    ],
    fonts: [
      { display: 'Cormorant Garamond', body: 'Manrope', axes: 'wght' },
      { display: 'Fraunces', body: 'Archivo', axes: 'opsz,wght' },
      { display: 'Libre Baskerville', body: 'Nunito Sans', axes: 'wght' },
    ],
    layouts: ['editorial-scroll', 'hero-centric', 'grid-showcase'],
    navModes: ['top-bar', 'hamburger'],
    cardStyles: ['editorial', 'glass', 'minimal'],
    spacing: 'airy',
  },
  'gaming-accessories': {
    name: 'Gaming Accessories & Peripherals',
    moods: ['edgy', 'dynamic', 'RGB'],
    palettes: [
      {
        name: 'RGB Neon',
        tokens: {
          '--paper': '#0A0A0F', '--ink': '#E0E0E0', '--primary': '#BB86FC', '--accent': '#03DAC6',
          '--lavender': '#1A1A2E', '--peach': '#16213E', '--chartreuse': '#0F3460',
          '--surface': '#12121A', '--surface-elevated': '#1A1A2E', '--border': '#2A2A3A',
          '--glow': 'rgba(187,134,252,0.15)', '--glow-strong': 'rgba(187,134,252,0.30)',
        },
      },
      {
        name: 'Red Fire',
        tokens: {
          '--paper': '#0A0A0A', '--ink': '#FFFFFF', '--primary': '#FF1744', '--accent': '#FF5252',
          '--lavender': '#1A1A1A', '--peach': '#2A2A2A', '--chartreuse': '#424242',
          '--surface': '#141414', '--surface-elevated': '#1A1A1A', '--border': '#2A2A2A',
          '--glow': 'rgba(255,23,68,0.15)', '--glow-strong': 'rgba(255,23,68,0.30)',
        },
      },
      {
        name: 'Cyber Blue',
        tokens: {
          '--paper': '#0D1117', '--ink': '#C9D1D9', '--primary': '#58A6FF', '--accent': '#79C0FF',
          '--lavender': '#161B22', '--peach': '#21262D', '--chartreuse': '#30363D',
          '--surface': '#161B22', '--surface-elevated': '#21262D', '--border': '#30363D',
          '--glow': 'rgba(88,166,255,0.15)', '--glow-strong': 'rgba(88,166,255,0.30)',
        },
      },
    ],
    fonts: [
      { display: 'Space Grotesk', body: 'Inter', axes: 'wght' },
      { display: 'Outfit', body: 'DM Sans', axes: 'wght' },
      { display: 'Rajdhani', body: 'Exo 2', axes: 'wght' },
    ],
    layouts: ['hero-centric', 'grid-showcase', 'editorial-scroll'],
    navModes: ['top-bar', 'hamburger'],
    cardStyles: ['glass', 'elevated', 'minimal'],
    spacing: 'compact',
  },
  'coffee-tea': {
    name: 'Coffee & Tea Accessories',
    moods: ['warm', 'aromatic', 'cozy'],
    palettes: [
      {
        name: 'Coffee Bean',
        tokens: {
          '--paper': '#FAF6F1', '--ink': '#2C1810', '--primary': '#6F4E37', '--accent': '#C4A77D',
          '--lavender': '#F5E6D3', '--peach': '#E8D5B7', '--chartreuse': '#D4A574',
          '--surface': '#FFFFFF', '--surface-elevated': '#FAF6F1', '--border': '#E8D5B7',
          '--glow': 'rgba(111,78,55,0.12)', '--glow-strong': 'rgba(111,78,55,0.25)',
        },
      },
      {
        name: 'Tea Garden',
        tokens: {
          '--paper': '#F8F5F0', '--ink': '#1A2E1A', '--primary': '#4A7C59', '--accent': '#8FB996',
          '--lavender': '#E8F5E9', '--peach': '#C8E6C9', '--chartreuse': '#A5D6A7',
          '--surface': '#FFFFFF', '--surface-elevated': '#F8F5F0', '--border': '#C8E6C9',
          '--glow': 'rgba(74,124,89,0.12)', '--glow-strong': 'rgba(74,124,89,0.25)',
        },
      },
      {
        name: 'Espresso Dark',
        tokens: {
          '--paper': '#1A1A1A', '--ink': '#F5F5F5', '--primary': '#D4A574', '--accent': '#C4A77D',
          '--lavender': '#2A2A2A', '--peach': '#3A3A3A', '--chartreuse': '#4A4A4A',
          '--surface': '#242424', '--surface-elevated': '#2A2A2A', '--border': '#3A3A3A',
          '--glow': 'rgba(212,165,116,0.15)', '--glow-strong': 'rgba(212,165,116,0.30)',
        },
      },
    ],
    fonts: [
      { display: 'Cormorant Garamond', body: 'Manrope', axes: 'wght' },
      { display: 'Fraunces', body: 'Archivo', axes: 'opsz,wght' },
      { display: 'Playfair Display', body: 'Source Sans 3', axes: 'wght' },
    ],
    layouts: ['editorial-scroll', 'hero-centric', 'grid-showcase'],
    navModes: ['top-bar', 'hamburger'],
    cardStyles: ['glass', 'editorial', 'minimal'],
    spacing: 'airy',
  },
}

// ─── DEFAULT PROFILE (for unknown categories) ─────────────────────
function generateRandomDesign(category, siteIndex) {
  const hue = (siteIndex * 47 + 120) % 360
  return {
    category,
    mood: 'custom',
    palette: {
      name: `Custom ${hue}`,
      tokens: {
        '--paper': `hsl(${hue}, 10%, 98%)`, '--ink': '#1A1A1A', '--primary': `hsl(${hue}, 60%, 35%)`,
        '--accent': `hsl(${(hue + 40) % 360}, 70%, 55%)`, '--lavender': `hsl(${hue}, 20%, 95%)`,
        '--peach': `hsl(${hue}, 15%, 90%)`, '--chartreuse': `hsl(${hue}, 20%, 85%)`,
        '--surface': '#FFFFFF', '--surface-elevated': `hsl(${hue}, 10%, 96%)`,
        '--border': `hsl(${hue}, 10%, 88%)`, '--glow': `hsla(${hue}, 60%, 35%, 0.12)`,
        '--glow-strong': `hsla(${hue}, 60%, 35%, 0.25)`,
      },
    },
    fonts: { display: 'Fraunces', body: 'Archivo', axes: 'opsz,wght' },
    layout: siteIndex % 2 === 0 ? 'hero-centric' : 'grid-showcase',
    navMode: 'top-bar',
    cardStyle: 'glass',
    spacing: 'airy',
  }
}

// ─── DESIGN SELECTION ────────────────────────────────────────────
function selectDesignForSite(category, siteIndex) {
  const profile = CATEGORY_DESIGN_PROFILES[category]
  if (!profile) return generateRandomDesign(category, siteIndex)
  const paletteIdx = siteIndex % profile.palettes.length
  const fontIdx = siteIndex % profile.fonts.length
  const layoutIdx = siteIndex % profile.layouts.length
  const navIdx = siteIndex % profile.navModes.length
  const cardIdx = siteIndex % profile.cardStyles.length
  return {
    category: profile.name,
    mood: profile.moods[siteIndex % profile.moods.length],
    palette: profile.palettes[paletteIdx],
    fonts: profile.fonts[fontIdx],
    layout: profile.layouts[layoutIdx],
    navMode: profile.navModes[navIdx],
    cardStyle: profile.cardStyles[cardIdx],
    spacing: profile.spacing,
  }
}

// ─── CSS GENERATION (with variable fonts, glassmorphism, animations) ──
function generateColorTokensCSS(design) {
  const fontDisplay = design.fonts.display.replace(/ /g, '+')
  const fontBody = design.fonts.body.replace(/ /g, '+')
  const axes = design.fonts.axes || 'wght'
  const axisParam = axes === 'opsz,wght' ? ',opsz' : ''
  const weightRange = '400;500;600;700'
  const displayWeightRange = '400;600;700;800;900'

  return `/* Auto-generated by Site Factory Design Engine v2 */
/* Category: ${design.category} | Mood: ${design.mood} | Palette: ${design.palette.name} */
/* Variable fonts, named tokens, glassmorphism, scroll animations */

@import url('https://fonts.googleapis.com/css2?family=${fontDisplay}:opsz,wght@9..${axes.includes('opsz') ? '144' : '72'},${displayWeightRange.replace(/;/g, ';opsz,wght@9..144,')}&family=${fontBody}:wght@${weightRange.replace(/;/g, ';')}&display=swap');

:root {
  /* Named color tokens */
${Object.entries(design.palette.tokens).map(([k, v]) => `  ${k}: ${v};`).join('\n')}
  /* Typography */
  --font-display: '${design.fonts.display}', serif;
  --font-body: '${design.fonts.body}', sans-serif;
  /* Radii */
  --radius-sm: ${design.spacing === 'compact' ? '4px' : design.spacing === 'airy' ? '10px' : '6px'};
  --radius-md: ${design.spacing === 'compact' ? '8px' : design.spacing === 'airy' ? '16px' : '10px'};
  --radius-lg: ${design.spacing === 'compact' ? '12px' : design.spacing === 'airy' ? '24px' : '16px'};
  /* Shadows */
  --shadow-sm: 0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
  --shadow-md: 0 4px 12px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04);
  --shadow-lg: 0 10px 40px rgba(0,0,0,0.10), 0 4px 12px rgba(0,0,0,0.06);
  /* Glassmorphism */
  --glass-bg: rgba(255,255,255,0.72);
  --glass-border: rgba(255,255,255,0.20);
  --glass-blur: blur(16px);
}

/* Scroll animations */
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(24px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.96); }
  to { opacity: 1; transform: scale(1); }
}
.animate-on-scroll {
  opacity: 0;
  transform: translateY(24px);
  transition: opacity 0.6s ease, transform 0.6s ease;
}
.animate-on-scroll.visible {
  opacity: 1;
  transform: translateY(0);
}

/* Glass card */
.glass-card {
  background: var(--glass-bg);
  backdrop-filter: var(--glass-blur);
  -webkit-backdrop-filter: var(--glass-blur);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
}

/* Base */
body {
  font-family: var(--font-body);
  background: var(--paper);
  color: var(--ink);
  line-height: 1.6;
}
h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-display);
  font-weight: 700;
  line-height: 1.2;
}
`
}

// ─── DESIGN_SYSTEM.md GENERATION ──────────────────────────────────
function generateDesignSystemMD(design, siteId, siteName) {
  return `# DESIGN_SYSTEM.md — ${siteName}

## 1. Design Direction

> ${design.mood.charAt(0).toUpperCase() + design.mood.slice(1)} ${design.category.toLowerCase()} store with a ${design.mood} aesthetic.

## 2. Color Palette — Named Tokens

| Token | Hex | Usage |
|-------|-----|-------|
| \`--paper\` | ${design.palette.tokens['--paper']} | Page background (warm white) |
| \`--ink\` | ${design.palette.tokens['--ink']} | Body text / headlines |
| \`--primary\` | ${design.palette.tokens['--primary']} | Primary button / brand |
| \`--accent\` | ${design.palette.tokens['--accent']} | Accent / promotion / badge |
| \`--lavender\` | ${design.palette.tokens['--lavender']} | Soft background sections |
| \`--peach\` | ${design.palette.tokens['--peach']} | Warm background accents |
| \`--chartreuse\` | ${design.palette.tokens['--chartreuse']} | Tertiary accent / highlights |
| \`--surface\` | ${design.palette.tokens['--surface']} | Card background |
| \`--surface-elevated\` | ${design.palette.tokens['--surface-elevated']} | Elevated card background |
| \`--border\` | ${design.palette.tokens['--border']} | Borders / dividers |
| \`--glow\` | ${design.palette.tokens['--glow']} | Subtle hover glow |
| \`--glow-strong\` | ${design.palette.tokens['--glow-strong']} | Active hover glow |

## 3. Typography — Variable Fonts

| Purpose | Font | Source | Axes |
|---------|------|--------|------|
| Display / Headings | ${design.fonts.display} | Google Fonts | ${design.fonts.axes} |
| Body / UI | ${design.fonts.body} | Google Fonts | wght |

## 4. Effects

- **Glassmorphism**: \`backdrop-filter: blur(16px)\` on elevated cards
- **Scroll animations**: \`IntersectionObserver\` triggers \`fadeInUp\` / \`scaleIn\`
- **Hover glow**: \`box-shadow: var(--glow)\` on interactive elements
- **Variable fonts**: Optical size and weight axes for refined typography

## 5. Spacing & Radius

- Spacing density: ${design.spacing}
- \`--radius-sm\`: ${design.spacing === 'compact' ? '4px' : design.spacing === 'airy' ? '10px' : '6px'}
- \`--radius-md\`: ${design.spacing === 'compact' ? '8px' : design.spacing === 'airy' ? '16px' : '10px'}
- \`--radius-lg\`: ${design.spacing === 'compact' ? '12px' : design.spacing === 'airy' ? '24px' : '16px'}

## 6. Layout

- Homepage: ${design.layout}
- Navigation: ${design.navMode}
- Product cards: ${design.cardStyle}

## 7. Differentiation

This site auto-generated with unique design parameters:
- Category-specific palette: ${design.palette.name}
- Font pairing: ${design.fonts.display} + ${design.fonts.body}
- Layout mode: ${design.layout}
- Card style: ${design.cardStyle}
- Mood: ${design.mood}
`
}

// ─── MAIN ENTRY ──────────────────────────────────────────────────
export function generateDesignForSite(category, siteIndex, siteId, siteName, outputDir) {
  const design = selectDesignForSite(category, siteIndex)
  mkdirSync(outputDir, { recursive: true })
  writeFileSync(join(outputDir, 'DESIGN_SYSTEM.md'), generateDesignSystemMD(design, siteId, siteName))
  writeFileSync(join(outputDir, 'color-tokens.css'), generateColorTokensCSS(design))
  return design
}

// CLI
if (process.argv[1] && process.argv[1].includes('auto-design')) {
  const category = process.argv[2] || 'health-supplements'
  const siteIndex = Number(process.argv[3] || '0')
  const siteId = process.argv[4] || 'SITE-TEST'
  const siteName = process.argv[5] || 'Test Store'
  const outDir = process.argv[6] || './out/design-test'
  const design = generateDesignForSite(category, siteIndex, siteId, siteName, outDir)
  console.log(JSON.stringify(design, null, 2))
}
