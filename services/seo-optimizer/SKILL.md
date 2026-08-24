# SEO Optimizer Agent — SKILL.md

## Role
Ensures site meets SEO best practices and generates SEO assets automatically.

## Input Contract
- `--site <siteDir>`: Path to site directory
- Scans: `app/**/*.tsx`, `app/layout.tsx`, `public/`

## Output Contract
- Writes `seo-report.json` to siteDir root
- Auto-generates `public/sitemap.xml` with all routes + product URLs
- Auto-generates `public/robots.txt` with sitemap reference
- Exits with code 0 (pass) or 1 (fail)

## Quality Gates (5 checks)

### 1. Meta Tags
- `layout.tsx` must export `metadata` object
- Must include: title, description, openGraph
- **Blocking**

### 2. Image Alt Text
- All `<img>` tags must have non-empty `alt` attribute
- Scans all `.tsx` files in `app/`
- **Blocking**

### 3. URL Structure
- Required routes: page, shop, product/[id], about, cart, checkout, privacy, refund, terms, returns
- **Blocking**

### 4. Internal Links
- Minimum 5 total links across all pages
- Minimum 3 internal links (href starting with `/` or `./`)
- **Blocking**

### 5. Sitemap & Robots
- Must have `sitemap.xml` (auto-generated if missing)
- Must have `robots.txt` (auto-generated if missing)
- **Non-blocking** (auto-fixes)

## Auto-Generated Assets

### sitemap.xml
```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://domain.com/</loc><priority>1.0</priority><changefreq>daily</changefreq></url>
  <url><loc>https://domain.com/shop</loc><priority>0.9</priority><changefreq>daily</changefreq></url>
  <!-- + product URLs -->
</urlset>
```

### robots.txt
```
User-agent: *
Allow: /
Sitemap: https://domain.com/sitemap.xml
```

## Integration
- Called by: `factory-scheduler.mjs` in `phaseSelfReview()`
- Command: `node services/seo-optimizer/optimize.mjs --site <siteDir>`
- Timeout: 30 seconds
- **Non-blocking**: Failures produce warnings, not errors
