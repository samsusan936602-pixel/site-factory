// Smoke — fast readiness probe. GET key routes, assert 200, zero console errors.
// Env: AUDIT_URL (default http://127.0.0.1:3216), AUDIT_ROUTES (csv), AUDIT_EVIDENCE (dir)
const fs = require('node:fs');
const path = require('node:path');
const { launch } = require('./browser.cjs');

const base = process.env.AUDIT_URL || 'http://127.0.0.1:3216';
const routes = (process.env.AUDIT_ROUTES || '/,/shop,/cart,/checkout').split(',').map(s => s.trim()).filter(Boolean);
const output = process.env.AUDIT_EVIDENCE || path.join(__dirname, 'evidence');

(async () => {
  fs.mkdirSync(output, { recursive: true });
  const browser = await launch();
  const report = { base, routes: [], errors: [] };
  try {
    const page = await (await browser.newContext()).newPage();
    page.on('pageerror', e => report.errors.push(e.message));
    for (const route of routes) {
      const res = await page.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
      report.routes.push({ route, status: res.status() });
      console.log(res.status() === 200 ? 'PASS' : 'FAIL', route, res.status());
    }
  } finally {
    fs.writeFileSync(path.join(output, 'smoke.json'), JSON.stringify(report, null, 2));
    await browser.close();
  }
  const bad = report.routes.filter(r => r.status !== 200).length + report.errors.length;
  console.log('SUMMARY', report.routes.length, 'routes;', report.errors.length, 'errors');
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
