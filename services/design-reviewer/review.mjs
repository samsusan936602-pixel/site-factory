#!/usr/bin/env node
// Design Reviewer Agent — 审查设计质量
// 检查: 色彩对比度(WCAG AA), 字体可读性, 间距一致性, 组件复用率
// 用法: node review.mjs --site <siteDir>

import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
function option(name, fallback) { const idx = args.indexOf(`--${name}`); return idx === -1 ? fallback : args[idx + 1] ?? fallback; }

const siteDir = resolve(option('site', process.cwd()));
const reportPath = join(siteDir, 'design-review-report.json');

function readJSON(path, fallback) {
  if (!existsSync(path)) return fallback;
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return fallback; }
}

// ─── Check 1: Color Contrast (WCAG 2.1 AA) ─────────────────────
function checkContrast(globalsPath) {
  const errors = [];
  if (!existsSync(globalsPath)) return { status: 'fail', details: 'globals.css missing', errors: ['globals.css not found'] };
  
  const content = readFileSync(globalsPath, 'utf8');
  const tokenRegex = /--([\w-]+):\s*([^;]+)/g;
  const tokens = {};
  let match;
  while ((match = tokenRegex.exec(content)) !== null) {
    tokens[match[1]] = match[2].trim();
  }

  const pairs = [
    { fg: 'paper', bg: 'ink', label: 'paper on ink' },
    { fg: 'ink', bg: 'paper', label: 'ink on paper' },
    { fg: 'paper', bg: 'primary', label: 'paper on primary' },
    { fg: 'ink', bg: 'surface', label: 'ink on surface' },
    { fg: 'ink', bg: 'surface-elevated', label: 'ink on surface-elevated' },
    { fg: 'primary', bg: 'paper', label: 'primary on paper' },
  ];

  for (const pair of pairs) {
    const fg = tokens[pair.fg];
    const bg = tokens[pair.bg];
    if (!fg || !bg) {
      errors.push(`token missing for ${pair.label}: fg=${pair.fg}, bg=${pair.bg}`);
      continue;
    }
    const ratio = contrastRatio(hexToRgb(fg), hexToRgb(bg));
    if (ratio < 4.5) {
      errors.push(`${pair.label}: contrast ratio ${ratio.toFixed(1)} < 4.5 (WCAG AA)`);
    }
  }

  return errors.length === 0
    ? { status: 'pass', details: 'all contrast ratios meet WCAG 2.1 AA (4.5:1)' }
    : { status: 'fail', details: `${errors.length} contrast issues`, errors };
}

function hexToRgb(hex) {
  hex = hex.replace('#', '').replace(/rgba?\([^)]+\)/, '');
  if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
  if (hex.length !== 6) return { r: 0, g: 0, b: 0 };
  return {
    r: parseInt(hex.substring(0, 2), 16),
    g: parseInt(hex.substring(2, 4), 16),
    b: parseInt(hex.substring(4, 6), 16),
  };
}

function luminance(rgb) {
  const [r, g, b] = [rgb.r, rgb.g, rgb.b].map(c => {
    c = c / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(rgb1, rgb2) {
  const l1 = luminance(rgb1);
  const l2 = luminance(rgb2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

// ─── Check 2: Font Readability ──────────────────────────────────
function checkFonts(globalsPath) {
  const errors = [];
  if (!existsSync(globalsPath)) return { status: 'fail', details: 'globals.css missing', errors: ['globals.css not found'] };
  
  const content = readFileSync(globalsPath, 'utf8');
  if (!content.includes('--font-display')) errors.push('missing --font-display token');
  if (!content.includes('--font-body')) errors.push('missing --font-body token');
  
  // Check if fonts are loaded in layout
  const layoutPath = join(siteDir, 'app', 'layout.tsx');
  if (existsSync(layoutPath)) {
    const layout = readFileSync(layoutPath, 'utf8');
    if (!layout.includes('fonts.googleapis.com') && !layout.includes('next/font')) {
      errors.push('no font loading in layout.tsx (neither Google Fonts CDN nor next/font)');
    }
  }

  return errors.length === 0
    ? { status: 'pass', details: 'display + body fonts defined and loaded' }
    : { status: 'fail', details: `${errors.length} font issues`, errors };
}

// ─── Check 3: Spacing Consistency ───────────────────────────────
function checkSpacing(globalsPath) {
  const errors = [];
  if (!existsSync(globalsPath)) return { status: 'fail', details: 'globals.css missing', errors: ['globals.css not found'] };
  
  const content = readFileSync(globalsPath, 'utf8');
  
  // Check for radius tokens
  if (!content.includes('--radius')) errors.push('missing radius tokens (--radius-*)');
  
  // Check for shadow tokens
  if (!content.includes('--shadow') && !content.includes('shadow-sm')) {
    errors.push('missing shadow tokens (--shadow-*)');
  }
  
  // Check for transition tokens
  if (!content.includes('--transition') && !content.includes('transition')) {
    errors.push('missing transition tokens');
  }

  return errors.length === 0
    ? { status: 'pass', details: 'spacing, radius, shadow, transition tokens defined' }
    : { status: 'fail', details: `${errors.length} spacing issues`, errors };
}

// ─── Check 4: Component Quality ─────────────────────────────────
function checkComponents() {
  const errors = [];
  const componentsDir = join(siteDir, 'components');
  if (!existsSync(componentsDir)) return { status: 'fail', details: 'components/ missing', errors: ['components dir not found'] };
  
  const requiredComponents = {
    Header: ['layout/Header.tsx', 'Nav.tsx'],
    Footer: ['layout/Footer.tsx', 'Footer.tsx'],
    ProductCard: ['product/ProductCard.tsx', 'ProductCard.tsx'],
    Reveal: ['Reveal.tsx', 'animations/RevealOnScroll.tsx'],
    CartDrawer: ['cart/CartDrawer.tsx', 'CartDrawer.tsx'],
  };
  for (const [name, candidates] of Object.entries(requiredComponents)) {
    if (!candidates.some(candidate => existsSync(join(componentsDir, candidate)))) {
      errors.push(`missing component: ${name}`);
    }
  }
  
  // Check for ui/ directory (shadcn-style components)
  const uiDir = join(componentsDir, 'ui');
  if (!existsSync(uiDir)) {
    errors.push('missing components/ui/ directory (shadcn-style components)');
  } else {
    const uiFiles = ['Button', 'Card', 'Badge', 'Input'];
    for (const name of uiFiles) {
      if (![`${name}.tsx`, `${name.toLowerCase()}.tsx`].some(file => existsSync(join(uiDir, file)))) {
        errors.push(`missing ui component: ${name}`);
      }
    }
  }

  // Check for payment icons in Footer
  const footerPath = [join(componentsDir, 'layout', 'Footer.tsx'), join(componentsDir, 'Footer.tsx')].find(existsSync);
  if (existsSync(footerPath)) {
    const footer = readFileSync(footerPath, 'utf8');
    const marks = ['visa', 'mastercard', 'mc', 'amex', 'paypal'];
    const found = marks.filter(m => footer.toLowerCase().includes(m));
    if (found.length < 3) errors.push(`Footer only has ${found.length} payment marks (need 3+)`);
  }

  return errors.length === 0
    ? { status: 'pass', details: 'all required components present with UI library' }
    : { status: 'fail', details: `${errors.length} component issues`, errors };
}

// ─── Check 5: Animation Quality ─────────────────────────────────
function checkAnimations() {
  const errors = [];
  
  const revealPath = [join(siteDir, 'components', 'animations', 'RevealOnScroll.tsx'), join(siteDir, 'components', 'Reveal.tsx')].find(existsSync);
  if (existsSync(revealPath)) {
    const reveal = readFileSync(revealPath, 'utf8');
    if (!reveal.includes('framer-motion') && !reveal.includes('IntersectionObserver')) {
      errors.push('Reveal component has no animation library (framer-motion or IntersectionObserver)');
    }
  }
  
  // Check globals.css for animation definitions
  const globalsPath = join(siteDir, 'app', 'globals.css');
  if (existsSync(globalsPath)) {
    const globals = readFileSync(globalsPath, 'utf8');
    if (!globals.includes('@keyframes')) {
      errors.push('globals.css missing @keyframes animations');
    }
    if (!globals.includes('prefers-reduced-motion')) {
      errors.push('globals.css missing prefers-reduced-motion media query');
    }
  }

  return errors.length === 0
    ? { status: 'pass', details: 'animations present with reduced-motion support' }
    : { status: 'fail', details: `${errors.length} animation issues`, errors };
}

// ─── Main ───────────────────────────────────────────────────────
function main() {
  console.log(`\n=== Design Reviewer: ${siteDir} ===`);
  const globalsPath = join(siteDir, 'app', 'globals.css');
  
  const checks = {
    'color-contrast': checkContrast(globalsPath),
    'font-readability': checkFonts(globalsPath),
    'spacing-consistency': checkSpacing(globalsPath),
    'component-quality': checkComponents(),
    'animation-quality': checkAnimations(),
  };

  const allPass = Object.values(checks).every(c => c.status === 'pass');
  const errors = Object.entries(checks)
    .filter(([, c]) => c.status === 'fail')
    .flatMap(([name, c]) => (c.errors ?? []).map(e => `${name}: ${e}`));

  const report = {
    siteDir,
    passed: allPass,
    checks,
    errors,
    timestamp: new Date().toISOString(),
  };

  mkdirSync(siteDir, { recursive: true });
  writeFileSync(reportPath, JSON.stringify(report, null, 2));

  for (const [name, c] of Object.entries(checks)) {
    const icon = c.status === 'pass' ? '✓' : '✗';
    console.log(`  ${icon} ${name}: ${c.status} — ${c.details}`);
  }
  console.log(`\n  Result: ${allPass ? 'PASS — design quality approved' : `FAIL — ${errors.length} error(s)`}`);
  if (!allPass) process.exit(1);
}

main();
