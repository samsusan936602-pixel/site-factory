// Journey — purchase flow: product qty → cart drawer → checkout → order complete.
// Parameterized; site-specific labels via env with 016 defaults.
// Env: AUDIT_URL, AUDIT_EVIDENCE, AUDIT_COOKIE_KEY, AUDIT_CART_KEY, AUDIT_PRODUCT_ID
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const AxeBuilder = require('@axe-core/playwright').default;
const { launch } = require('./browser.cjs');

const base = process.env.AUDIT_URL || 'http://127.0.0.1:3216';
const output = process.env.AUDIT_EVIDENCE || path.join(__dirname, 'evidence');
const cookieKey = process.env.AUDIT_COOKIE_KEY || 'apex-cookie-consent';
const cartKey = process.env.AUDIT_CART_KEY || 'apex-cart';
const productId = process.env.AUDIT_PRODUCT_ID || 'saddle-pack-2-5l';

const report = { checks: [], axe: [] };

(async () => {
  fs.mkdirSync(output, { recursive: true });
  const browser = await launch();
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    page.setDefaultTimeout(20000);
    await page.addInitScript(key => { localStorage.setItem(key, 'necessary-only'); }, cookieKey);
    const check = (name, cond) => { assert.ok(cond, name); report.checks.push(name); console.log('PASS', name); };
    const audit = async name => {
      const res = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      const violations = res.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => ({ target: n.target, failure: n.failureSummary })) }));
      report.axe.push({ name, violations });
      console.log('AXE', name, violations.map(v => `${v.id}:${v.nodes.length}`).join(',') || '0 violations');
    };

    await page.goto(`${base}/product/${productId}`, { waitUntil: 'networkidle', timeout: 90000 });
    await page.getByRole('button', { name: 'Increase quantity', exact: true }).click();
    await page.getByRole('button', { name: 'Increase quantity', exact: true }).click();
    await page.waitForTimeout(200);
    check('Selected quantity 3', await page.getByLabel('Selected quantity').textContent() === '3');
    await page.getByRole('button', { name: 'Add to cart', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    await page.waitForTimeout(500);
    check('Quantity reaches persisted cart', await page.evaluate(key => JSON.parse(localStorage.getItem(key)).state.items[0].quantity === 3, cartKey));
    check('Modal receives focus', await page.evaluate(() => !!document.activeElement.closest('[role="dialog"]')));
    check('Background is inert', await page.locator('main').evaluate(el => el.inert));
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });

    await page.goto(base + '/cart', { waitUntil: 'networkidle', timeout: 90000 });
    await page.getByRole('link', { name: 'Checkout', exact: true }).click();
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    check('Checkout exposes validation errors', await page.getByRole('alert').count() > 0);
    await page.getByLabel('Email address', { exact: false }).fill('audit@example.test');
    await page.getByLabel('First name', { exact: false }).fill('Audit');
    await page.getByLabel('Last name', { exact: false }).fill('Preview');
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await audit('checkout-shipping');
    console.log('Journey complete.');
  } finally {
    fs.writeFileSync(path.join(output, 'journey.json'), JSON.stringify(report, null, 2));
    await browser.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
