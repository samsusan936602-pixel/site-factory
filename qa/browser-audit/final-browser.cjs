// Final browser audit — responsive layout, axe a11y, catalog/data, journey.
// Migrated from Temp; now parameterized via env. Site-specific selectors
// (brand font, cart localStorage key, contact mailto) moved to env with 016 defaults.
//
// Env:
//   AUDIT_URL           base URL            (default http://127.0.0.1:3216)
//   AUDIT_EVIDENCE      evidence dir        (default ./evidence)
//   AUDIT_COOKIE_KEY    consent storage key (default apex-cookie-consent)
//   AUDIT_CART_KEY      cart storage key    (default apex-cart)
//   AUDIT_BRAND_FONT    expected h1 font    (default Syne)
//   AUDIT_PRODUCT_ID    sample product slug (default saddle-pack-2-5l)
//   AUDIT_DOMAIN        public domain for mailto/sitemap checks (default chainlinesupply.com)
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const AxeBuilder = require('@axe-core/playwright').default;
const { launch } = require('./browser.cjs');

const base = process.env.AUDIT_URL || 'http://127.0.0.1:3216';
const output = process.env.AUDIT_EVIDENCE || path.join(__dirname, 'evidence');
const cookieKey = process.env.AUDIT_COOKIE_KEY || 'apex-cookie-consent';
const cartKey = process.env.AUDIT_CART_KEY || 'apex-cart';
const brandFont = process.env.AUDIT_BRAND_FONT || 'Syne';
const productId = process.env.AUDIT_PRODUCT_ID || 'saddle-pack-2-5l';
const domain = process.env.AUDIT_DOMAIN || 'chainlinesupply.com';

const routes = ['/', '/shop', '/search?q=mount', `/product/${productId}`, '/about', '/contact', '/faq', '/login', '/register', '/account', '/cart', '/checkout', '/shipping', '/privacy', '/terms', '/returns', '/refund', '/warranty', '/accessibility', '/cookie-policy', '/prop65', '/nonexistent-page'];
const report = { layouts: [], axe: [], checks: [], errors: [], requests: [] };

(async () => {
  fs.mkdirSync(output, { recursive: true });
  const browser = await launch();
  try {
    const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    await context.addInitScript(key => localStorage.setItem(key, 'necessary-only'), cookieKey);
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.on('pageerror', e => report.errors.push(e.message));
    const external = new Set();
    page.on('request', r => { if (/^https?:/.test(r.url()) && !r.url().startsWith(base)) external.add(r.url()); });
    const check = (name, condition) => { assert.ok(condition, name); report.checks.push(name); console.log('PASS', name); };

    for (const route of routes) {
      await page.setViewportSize({ width: 1366, height: 768 });
      const response = await page.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForTimeout(500);
      await page.evaluate(() => Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 4000))]));
      if (route === '/') {
        for (const heading of await page.locator('main h2').all()) { await heading.scrollIntoViewIfNeeded(); await page.waitForTimeout(100); }
        await page.waitForTimeout(700);
        await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      }
      for (const width of [320, 390, 768, 1366, 1440]) {
        await page.setViewportSize({ width, height: width < 768 ? 844 : 768 });
        const layout = await page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth, h1: document.querySelectorAll('h1').length, font: getComputedStyle(document.querySelector('h1')).fontFamily }));
        report.layouts.push({ route, ...layout });
        assert.equal(layout.h1, 1, `h1 ${route} at ${width}`);
        assert.ok(layout.scrollWidth <= width, `Overflow ${route} at ${width}: ${layout.scrollWidth}`);
        assert.ok(layout.font.includes(brandFont), `Brand font ${route}`);
      }
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      const violations = axe.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.map(n => ({ target: n.target, failure: n.failureSummary })) }));
      report.axe.push({ route, violations });
      console.log('PAGE', route, response.status(), '5 widths OK', 'axe', violations.map(v => `${v.id}:${v.nodes.length}`).join(',') || '0');
      if (['/', '/shop', `/product/${productId}`, '/about', '/shipping'].includes(route)) {
        await page.screenshot({ path: path.join(output, `final-${route.replace(/[^a-z0-9]/gi, '-')}-desktop.png`) });
      }
      fs.writeFileSync(path.join(output, 'final-browser.json'), JSON.stringify(report, null, 2));
    }

    // Catalog
    await page.goto(base + '/shop', { waitUntil: 'networkidle' });
    const cats = await (await fetch(base + '/api/categories')).json();
    check('Catalog categories present', Array.isArray(cats) && cats.length > 0);
    for (const cat of cats) {
      const data = await (await fetch(base + `/api/products?category=${cat.slug}`)).json();
      assert.ok(data.every(p => p.categorySlug === cat.slug));
    }
    await page.getByRole('button', { name: /All/ }).first().click();
    await page.selectOption('#sort-products', 'price-low');
    await page.waitForTimeout(500);
    const prices = await page.locator('.product-price').allTextContents();
    const values = prices.map(p => Number(p.replace(/[^0-9.]/g, '')));
    check('Catalog sort ascending', values.length > 0 && values.every((v, i) => i === 0 || v >= values[i - 1]));

    // Product schema
    const product = await (await fetch(base + `/api/products?id=${productId}`)).json();
    await page.goto(base + '/product/' + product.id, { waitUntil: 'networkidle' });
    const schemas = (await page.locator('script[type="application/ld+json"]').allTextContents()).map(JSON.parse);
    check('Organization / Store / Product JSON-LD valid', ['Organization', 'Store', 'Product'].every(t => schemas.some(s => s['@type'] === t)));

    const violationCount = report.axe.reduce((s, p) => s + p.violations.length, 0);
    report.requests = [...external];
    check('Zero browser errors', report.errors.length === 0);
    console.log('SUMMARY', report.layouts.length, 'layout checks;', report.checks.length, 'interaction/data checks;', violationCount, 'axe rule failures');
    if (violationCount) process.exitCode = 1;
  } finally {
    fs.writeFileSync(path.join(output, 'final-browser.json'), JSON.stringify(report, null, 2));
    await browser.close();
  }
})().catch(error => { console.error(error); process.exit(1); });
