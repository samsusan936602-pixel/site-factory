// Preview — full-page screenshots desktop + mobile, scroll-through to force lazy load.
// Env: AUDIT_URL, AUDIT_EVIDENCE, AUDIT_COOKIE_KEY (default apex-cookie-consent)
const fs = require('node:fs');
const path = require('node:path');
const { launch } = require('./browser.cjs');

const base = process.env.AUDIT_URL || 'http://127.0.0.1:3216';
const output = process.env.AUDIT_EVIDENCE || path.join(__dirname, 'evidence');
const cookieKey = process.env.AUDIT_COOKIE_KEY || 'apex-cookie-consent';

(async () => {
  fs.mkdirSync(output, { recursive: true });
  const browser = await launch();
  try {
    for (const [name, viewport] of [
      ['desktop', { width: 1440, height: 900 }],
      ['mobile', { width: 390, height: 844 }],
    ]) {
      const context = await browser.newContext({ viewport });
      await context.addInitScript(key => localStorage.setItem(key, 'necessary-only'), cookieKey);
      const page = await context.newPage();
      const response = await page.goto(base, { waitUntil: 'networkidle', timeout: 60000 });
      if (response.status() !== 200) throw new Error(`Home returned ${response.status()}`);
      await page.evaluate(() => document.fonts.ready);
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let top = 0; top < height; top += Math.floor(viewport.height * 0.7)) {
        await page.evaluate(t => window.scrollTo({ top: t, behavior: 'instant' }), top);
        await page.waitForTimeout(120);
      }
      for (const image of await page.locator('main img').all()) {
        await image.scrollIntoViewIfNeeded();
        await image.evaluate(el => el.decode());
      }
      await page.evaluate(() => scrollTo(0, 0));
      await page.screenshot({ path: path.join(output, `preview-${name}-full.png`), fullPage: true });
      console.log('PASS', name, 'screenshot');
      await context.close();
    }
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
