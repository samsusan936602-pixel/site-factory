// Shared browser bootstrap — removes hard-coded Temp / Chrome paths.
// Resolution order for the Chromium executable:
//   1. BROWSER_EXECUTABLE env var (explicit override)
//   2. Playwright-managed browsers under %LOCALAPPDATA%\ms-playwright (auto-detect newest)
//   3. Playwright default (undefined → let playwright decide; errors if not installed)
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

function resolveExecutable() {
  if (process.env.BROWSER_EXECUTABLE && fs.existsSync(process.env.BROWSER_EXECUTABLE)) {
    return process.env.BROWSER_EXECUTABLE;
  }
  const root = process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'ms-playwright') : null;
  if (root && fs.existsSync(root)) {
    const candidates = fs.readdirSync(root)
      .filter(d => /^chromium[-_]/.test(d))
      .map(d => {
        const exe = path.join(root, d, 'chrome-win64', 'chrome.exe');
        return fs.existsSync(exe) ? { dir: d, exe, mtime: fs.statSync(exe).mtimeMs } : null;
      })
      .filter(Boolean)
      .sort((a, b) => b.mtime - a.mtime);
    if (candidates.length) return candidates[0].exe;
  }
  return undefined; // fall back to playwright's own resolution
}

async function launch() {
  const executablePath = resolveExecutable();
  return chromium.launch({ executablePath, headless: true });
}

module.exports = { launch, resolveExecutable };
