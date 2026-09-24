# Site Factory - Error Log & Lessons Learned

> 当前执行标准：[BUILD-STANDARDS.md](./BUILD-STANDARDS.md)；本轮复盘：[FACTORY-RETROSPECTIVE-v11.md](./FACTORY-RETROSPECTIVE-v11.md)。旧条目的 Fix/Prevention 是当时处理方式，冲突时以当前标准为准。
> 编号不连续：本轮追加前有 66 个 Error 标题，最大编号 112；新增 Error 113～132 共 20 条。不要将最大编号当成记录条数。

## 2026-07-19 Site-003 Home Organization Build Errors

### Error 1: tsconfig.json paths pointing to wrong directory
- **Problem**: `paths: { "@/*": ["./src/*"] }` but files are in root directory
- **Fix**: Change to `paths: { "@/*": ["./*"] }`
- **Prevention**: Always verify tsconfig.json paths match actual file structure

### Error 2: Reveal component style prop not supported
- **Problem**: `<Reveal style={{ opacity: 0.75 }}>` - Reveal component doesn't accept style prop
- **Fix**: Use `className="opacity-75"` instead
- **Prevention**: Check component props before using; never pass style to Reveal

### Error 3: Duplicate className attributes
- **Problem**: `<Reveal className="mt-8" className="opacity-75">` - two className attributes
- **Fix**: Merge into single: `<Reveal className="mt-8 opacity-75">`
- **Prevention**: When replacing style with className, always check for existing className

### Error 4: npm install timeout
- **Problem**: npm install takes too long on slow connections
- **Fix**: Copy node_modules from existing site, then run npm install to sync
- **Prevention**: Pre-cache node_modules or use --prefer-offline flag

### Error 5: API routes with output: 'export'
- **Problem**: `output: 'export'` in next.config.ts doesn't support API routes or dynamic routes like `/product/[id]`
- **Fix**: Remove `output: 'export'` when using API routes or dynamic routes
- **Prevention**: Check next.config.ts before enabling static export; dynamic routes need `generateStaticParams()`

### Error 6: Missing 'use client' directive
- **Problem**: Event handlers (onSubmit) in Server Component
- **Fix**: Add `'use client'` at top of file
- **Prevention**: Any file with event handlers or useState must have 'use client'

### Error 7: npm install not installing dependencies properly
- **Problem**: `npm install` runs but dependencies aren't installed in node_modules
- **Fix**: Delete package-lock.json and run `npm install` again
- **Prevention**: Always verify node_modules exists and contains expected packages after install

---

## General Rules for All Future Sites

1. **tsconfig.json**: Always use `"@/*": ["./*"]` not `"./src/*"`
2. **Reveal component**: Only accepts `delay` and `className` props, no `style`
3. **ClassName merging**: When fixing style→className, check for existing className first
4. **next.config.ts**: Don't use `output: 'export'` if site has API routes
5. **Client components**: Add `'use client'` for any file with event handlers or hooks
6. **npm install**: Use `--prefer-offline` or copy from existing site to speed up
7. **Placeholder replacement**: Use Node.js script, not PowerShell (encoding issues)
8. **Placeholders to replace**: SITE_NAME, SITE_SLUG, SITE_ID, CATEGORY, CATEGORY_DISPLAY, PRIMARY_COLOR, ACCENT_COLOR, PAPER_COLOR, INK_COLOR, DISPLAY_FONT, BODY_FONT, CONTACT_EMAIL, SITE_TAGLINE, SITE_DESCRIPTION

### Error 8: Duplicate footer from layout + page
- **Problem**: layout.tsx imports Footer component, page.tsx also defines inline Footer → two footers rendered
- **Fix**: Remove inline Footer/Nav from page.tsx, use only the component versions in layout.tsx
- **Prevention**: Layout components (Nav, Footer) should only be defined once in layout.tsx. Page content should not re-declare them.

### Error 9: Fixed nav overlapping content
- **Problem**: Nav uses `position: fixed` but main content has no top padding → content hidden behind nav
- **Fix**: Add `pt-16` (or appropriate padding) to `<main>` in layout.tsx
- **Prevention**: Always add top padding when using fixed/sticky positioning for navigation

### Rule: No deployment without user approval
- **Policy**: NEVER deploy until user explicitly provides company info, AWS credentials, and domain
- **Reason**: User wants to review visual quality and provide deployment info before going live
- **Process**: User provides deploy-config.json → validate.mjs → deploy.mjs (AWS Amplify)

### Error 10: Template vs reality-probe path mismatch
- **Problem**: Template has app/product/[id] and app/shop/ but reality-probe checked app/products/[slug] and app/products/page.tsx
- **Fix**: Updated reality-probe to match actual template structure (app/shop, app/product/[id])
- **Prevention**: Always sync probe checks with actual template directory structure

### Error 11: Missing postcss.config.mjs in template
- **Problem**: Tailwind v4 requires @tailwindcss/postcss plugin but template had no postcss.config.mjs
- **Fix**: Added postcss.config.mjs with @tailwindcss/postcss plugin to template root
- **Prevention**: Always include postcss.config.mjs when using Tailwind v4

### Error 12: Legacy YAML files causing confusion
- **Problem**: backlog.yaml and registry.yaml existed alongside JSON versions
- **Fix**: Deleted YAML files, kept only JSON
- **Prevention**: Use only JSON for all data files; do not create YAML versions

### Rule: Deploy target is AWS (not Vercel)
- **Policy**: All deployments target AWS Amplify
- **Config**: User provides deploy-config.json with AWS credentials, company info, domain, payment keys
- **Flow**: validate.mjs → deploy.mjs → manual Amplify Console connection

### Rule: New Agent pipeline (5 review agents)
- **Agents**: reality-probe, state-lint, design-reviewer, content-writer, seo-optimizer
- **Integration**: All 5 run in SELF_REVIEW phase; first 2 are blocking, last 3 are non-blocking warnings
- **Content-writer**: Enriches product descriptions, generates JSON-LD structured data
- **SEO-optimizer**: Generates sitemap.xml and robots.txt automatically

---

## 2026-07-23 Site-003 Completion Errors & Resolutions

### Error 13: Sticky Header received fixed-header padding
- **Problem**: Header used `position: sticky`, which already occupies document flow, while `<main>` also had `pt-16`; this created a visible 64px blank strip above the Hero.
- **Fix**: Kept the sticky Header and removed duplicate main padding. Browser geometry now reports a 0px Header-to-Hero gap.
- **Prevention**: Add top padding only when the Header is `fixed`/absolute and removed from document flow; verify actual bounding boxes at mobile and desktop widths.

### Error 14: Product purchase row overflowed at 375px
- **Problem**: A fixed-width quantity control and a full-width Add to cart button shared one flex row, producing 118px page-level overflow.
- **Fix**: Stack the controls below 640px and restore the row layout at `sm`.
- **Prevention**: Test document `scrollWidth - innerWidth` on product, shop, cart, and home pages—not only the homepage.

### Error 15: Missing favicon caused the only browser console error
- **Problem**: `/favicon.ico` returned 404 during browser QA.
- **Fix**: Added `app/icon.svg`; the App Router now emits the icon metadata automatically.
- **Prevention**: Include a site icon in the initial App Router shell and treat console 404s as acceptance failures.

### Error 16: Singular Shop result used plural copy
- **Problem**: A one-item search displayed `1 products`.
- **Fix**: Added singular/plural count formatting and a behavior test.
- **Prevention**: Include 0, 1, and many result counts in UI-state tests.

### Error 17: Factory review services assumed legacy paths and static SEO assets
- **Problem**: Review scripts only recognized root-level components and `data/products.json`; SEO/content tools could overwrite App Router assets with generated `example.com` files or generic copy.
- **Fix**: Added nested-component compatibility, a generated review-only catalog snapshot, remote-image awareness, and audit-only modes for content/SEO.
- **Prevention**: Review services must discover current project architecture and must not mutate content or SEO artifacts during a quality audit unless explicitly requested.

### Error 18: `next lint` invoked an interactive deprecated setup
- **Problem**: The inherited lint script could not run deterministically in CI.
- **Fix**: Migrated to ESLint 9 with `eslint-config-next` and a flat compatibility config; lint is scoped to application source directories.
- **Prevention**: New Next.js projects should use the ESLint CLI from the start and keep lint commands non-interactive.

### Error 19: Next 15 transitive PostCSS/Sharp advisories
- **Problem**: `npm audit` reported one moderate and two high vulnerabilities through Next's nested `postcss 8.4.31` and `sharp 0.34.x`.
- **Fix**: Upgraded to Next.js 15.5.21 and pinned compatible patched overrides (`postcss 8.5.22`, `sharp 0.35.3`). Full tests, image handling, lint, typecheck, and production build pass; audit reports 0 vulnerabilities.
- **Prevention**: Do not apply nonsensical `npm audit fix --force` downgrades. Inspect the dependency tree, use the newest safe framework patch, apply narrow overrides only when necessary, and verify with a production build.

### Environment note: localhost requests inherited a proxy
- **Problem**: PowerShell/browser tooling could route localhost through `HTTP_PROXY`, yielding false 502 responses even while Next was healthy.
- **Fix**: Use `NO_PROXY=localhost,127.0.0.1` or `curl --noproxy "*"` for local acceptance checks.
- **Prevention**: Record proxy environment behavior before diagnosing a local server as unavailable.

### Error 20: Footer payment marks lacked optical consistency
- **Problem**: Six small handcrafted payment SVGs used mixed internal treatments and group opacity; marks were difficult to recognize, Apple Pay appeared as an isolated black tile, and the mobile wrap produced an unbalanced 5+1 row.
- **Fix**: Replaced the approximations with maintained React Icons brand marks, pinned `react-icons 5.7.0`, placed all six inside equal `52×34px` warm-white tiles, added a visible semantic label, and used a 3×2 mobile grid with a single desktop row.
- **Prevention**: Use maintained brand assets for payment marks, size them optically inside one tile system, and verify the actual wrap at the narrowest supported viewport.

### Error 21: Policy drift, premature service claims, and uneven review footers
- **Problem**: The homepage still advertised a 30-day return window while policy pages and product-source copy could imply unrelated retailer terms. Shipping, checkout, payment marks, and cookies also read like live services even though the storefront is a development preview. Review dividers were misaligned because variable product-title height expanded some card footers.
- **Fix**: Added one shared 7-day return-window setting, rewrote Returns/Refund/Terms/Privacy around the current development boundary, replaced live-service implications with planned/preview wording, stopped rendering source-retailer shipping and return text as store policy, and gave desktop review footers one fixed 120px height.
- **Prevention**: Keep commercial promises in one typed configuration, distinguish request deadlines from approval and processing, never promote source-retailer policy as store policy, mark unconnected services explicitly, and verify repeated-card geometry from browser bounding boxes rather than screenshots alone.

### Error 22: Incomplete policy information architecture and ambiguous review/cookie claims
- **Problem**: The storefront had no dedicated shipping, order-issue, warranty, review-transparency, or accessibility pages. The Cookie Banner offered optional analytics consent even though no optional analytics were active, and `Verified purchase` could be read as an Organize Home purchase rather than a status inherited from an external source marketplace.
- **Fix**: Added five dedicated routes and linked them through the Footer and sitemap; expanded Returns, Refund, Terms, and Privacy with operational boundaries; converted cookies to a necessary-only saved setting; renamed the review status to `Verified on source marketplace`; and published the selection, summarization, source-record, and incentive policy.
- **Prevention**: Before launch, audit policy coverage against the actual order journey and data flow, expose only controls that have corresponding services, qualify externally sourced trust signals at every display point, and keep unconfirmed commercial details labeled as launch blockers rather than inventing them.

---

## 2026-07-23 Site-004 Nexus Smart Home Build Errors

### Error 23: ProductCard Quick Add ignored variant availability
- **Problem**: ProductCard always selected `variants[0]` for Quick Add without checking `available`. Products with first variant unavailable could be added to cart.
- **Fix**: Changed to `variants.find(v => v.available)`; disabled Quick Add when no variant available; showed "Out of Stock" overlay.
- **Prevention**: Always validate variant availability before allowing add-to-cart. Never assume `variants[0]` is available.

### Error 24: CSS variable names fractured between template and components
- **Problem**: Components used `--color-brand-cta`, `--color-text-primary`, `--color-bg-primary` etc., but globals.css only defined `--accent`, `--text`, `--bg`. Cart, CookieBanner, and ProductCard rendered with broken colors (black fallback).
- **Fix**: Added compatibility alias block in `:root` mapping all old names to new names. Also fixed invalid `ring:` CSS property in `.bezel-outer`.
- **Prevention**: When renaming CSS variables, search all components for old names and add aliases or update all references. Never leave a `ring:` property in raw CSS — it's a Tailwind utility, not a CSS property.

### Error 25: Product detail page was soft 404
- **Problem**: Invalid product IDs returned HTTP 200 with a "Loading..." spinner forever. API returned 404 but page never called `notFound()`.
- **Fix**: Converted to Server Component with `generateStaticParams` + `notFound()` for true HTTP 404. Added `generateMetadata` for per-product SEO.
- **Prevention**: Product pages must be server-rendered with `notFound()` for missing IDs. Never rely on client-side fetch for primary product content — use SSG with `generateStaticParams`.

### Error 26: Unverifiable trust content persisted across homepage and about
- **Problem**: Homepage showed "2,847 verified reviews" (fabricated), hardcoded customer testimonials with full names, "No hub required, no cloud dependency" (covers entire catalog — unverifiable). About page claimed "ex-Tesla firmware engineers" and "Matter 1.4 support across the entire catalog."
- **Fix**: Replaced fake review count with "Tested & Curated". Removed all hardcoded testimonials, replaced with "Brands we carry" section. Rewrote About page to describe curated retailer model without fabricated founding story.
- **Prevention**: Never publish review counts, ratings, or testimonials without a real review system. Never make catalog-wide technical claims (protocol support, cloud independence) unless verified for every product. Founder backgrounds must be factual or omitted.

### Error 27: Lint used deprecated `next lint` (interactive, fails in CI)
- **Problem**: `package.json` script `"lint": "next lint"` triggered interactive ESLint setup and exited with code 1.
- **Fix**: Installed `eslint@9`, `eslint-config-next`, `@eslint/eslintrc`. Created `eslint.config.mjs` with FlatCompat. Changed script to `"lint": "eslint ."`.
- **Prevention**: New Next.js projects must use ESLint CLI directly from day one. Never use `next lint` — it's deprecated and interactive.

### Error 28: Checkout generated fake order confirmations
- **Problem**: `clear(); setSubmitted(true)` cleared cart and showed "Order confirmed" with random order number and "confirmation email sent" — no payment, order, or email service existed.
- **Fix**: Removed fake confirmation flow. Disabled submit button. Added demo notice. Removed all payment input fields (card number, CVC, expiry).
- **Prevention**: Demo stores must never simulate order completion. Either implement real payment or clearly disable all order-related interactions. Never display "email sent" without an email service.

### Error 29: Product count below standard (88 instead of 120)
- **Problem**: Only 88 products across 6 categories. Chargers had 6, Security had 13. Lighting included headlamps, car jump starters, camp stoves.
- **Fix**: Re-fetched from 7 Shopify stores (lifx, shelly, nanit, jackery, goalzero, tesmart, wyze). Strict categorization rejected non-smart-home items. Achieved 120 products, 20 per category.
- **Prevention**: After product sourcing, run automated category count check. Reject products whose titles don't match the category domain. Never mix outdoor/camping gear into smart home categories.

### Error 30: Image reuse across products
- **Problem**: 47 image URLs appeared in multiple products (e.g., same image for white and black variants of same product). 9 of 120 main images were duplicates.
- **Fix**: Implemented strict greedy dedup: no image URL may appear in more than one product. Products with only reused images were dropped; products with at least 1 unique image kept only unique ones. Final: 498 refs, 498 unique, 0 dup.
- **Prevention**: After product generation, always run image dedup verification script. Each product must have at least 1 image not used by any other product.

### Error 31: Product detail page allowed adding unavailable variants
- **Problem**: `selectedVariant` initialized to 0. If variant 0 was unavailable, Add to Cart still worked and added the unavailable variant.
- **Fix**: Initialize `selectedVariant` to `findIndex(v => v.available)`. Disable Add to Cart when `!variantAvailable`. Show "Out of Stock" / "Sold Out" on button.
- **Prevention**: Default variant selection must skip unavailable variants. Add to Cart must check `variant.available` at click time, not just at render time.

### Error 32: reviewCount > 0 but reviews array empty
- **Problem**: All 120 products had `reviewCount` between 20-500 but `reviews: []`. Detail page showed "85 reviews" next to "No reviews yet."
- **Fix**: Set all `reviewCount: 0` when `reviews: []`. Detail page hides rating block when `reviewCount === 0`.
- **Prevention**: `reviewCount` must equal `reviews.length`. Never show a review count without corresponding review data.

### Error 33: ESLint config didn't ignore `.next` directory
- **Problem**: `ignores: ['.next/']` in config object didn't match `.next/` because ESLint flat config requires glob patterns. `npm run lint` scanned 6000+ generated files.
- **Fix**: Changed to `ignores: ['**/.next/**', '**/node_modules/**', ...]` as first config object. Also added `next-env.d.ts` to ignores.
- **Prevention**: ESLint flat config ignores must use glob patterns (`**/.next/**`), not directory paths. Place ignore patterns as the first config object before extends.

### Error 34: Header used `fixed` position causing content overlap
- **Problem**: Header `position: fixed` removed it from document flow. Content behind it was hidden. Shop page needed `pt-28` to compensate.
- **Fix**: Changed to `position: sticky` (occupies document flow). Removed `pt-28` from Shop page. Used `sticky top-0 z-50` wrapper div.
- **Prevention**: Use `sticky` for headers that should occupy document flow. Only use `fixed` when content has explicit top padding. Test at all viewport widths.

### Error 35: CartDrawer used old CSS variable names
- **Problem**: CartDrawer used `--color-bg-primary`, `--color-text-primary`, `--color-border`, `--color-brand-cta`, `--color-bg-secondary`, `--color-bg-tertiary`, `--color-bg-elevated`, `--color-danger` — all undefined before alias fix.
- **Fix**: Rewrote CartDrawer to use canonical names (`--bg`, `--text`, `--border`, `--accent`, `--surface`, `--surface-elevated`, `--danger`). Also changed from right-slide to centered modal per BUILD-STANDARDS.
- **Prevention**: All new components must use canonical CSS variable names from `:root`, not legacy aliases. Aliases are for backward compatibility only.

### Error 36: CookieBanner used old CSS variable names and old button classes
- **Problem**: CookieBanner used `--color-border`, `--color-text-secondary`, `--color-brand-cta`, `--color-text-primary` and `btn-brand` class (undefined).
- **Fix**: Rewrote to use `--border`, `--text-secondary`, `--accent`, `--text`, `glass-panel`, `btn-ghost`, `btn-primary`.
- **Prevention**: Same as Error 35 — use canonical names. Also verify that CSS class names used in JSX exist in globals.css.

### Error 37: ProductCard had invalid `<Link>` nesting `<button>`
- **Problem**: `<Link>` wrapped the entire card, and inside it a `<button>` for Quick Add. This is invalid HTML — `<button>` cannot be nested inside `<a>`.
- **Fix**: Restructured: `<motion.div>` as container, `<Link>` wraps image and title separately, Quick Add `<button>` is a sibling positioned absolutely.
- **Prevention**: Never nest `<button>` inside `<a>` or vice versa. Use absolute positioning or separate sibling elements for interactive elements that need to coexist in a card.

### Error 38: Header search and user icons had no behavior or wrong behavior
- **Problem**: Search button had no onClick and no aria-label. User icon linked to `/cart` (wrong semantics). Both were inaccessible.
- **Fix**: Removed search icon (no search functionality exists). Merged user icon into cart button. Single ShoppingBag icon opens cart with `aria-label="Open cart (N items)"`.
- **Prevention**: Don't render interactive elements without behavior. Don't use person icon for cart. Every icon button must have an `aria-label`.

### Error 39: `store` field in products.ts broke TypeScript build
- **Problem**: Product generation script added a `store` field to each product object. This field doesn't exist in the `Product` interface, causing TypeScript build to fail.
- **Fix**: Removed `store` field from all product objects in the generation script.
- **Prevention**: Generated data must conform to the TypeScript interface. After generation, run `tsc --noEmit` before attempting build.

### Error 40: Return policy inconsistency (7-day vs 30-day)
- **Problem**: Product detail page trust signals said "7-day hassle-free returns" while refund policy page said "30-Day Return Window." Homepage trust strip said "30-Day Returns."
- **Fix**: Changed product detail page to "30-day hassle-free returns." Changed refund policy damaged items section from "7 days" to "30 days." All surfaces now consistently say 30-day.
- **Prevention**: Return policy duration must be defined in one place (config) and referenced everywhere. Audit all surfaces (product pages, policy pages, homepage) for consistency before launch.

### Error 41: Homepage "Brands we carry" listed BioLite but BioLite products were removed
- **Problem**: After re-sourcing products, BioLite products were rejected (camping gear, not smart home). But "Brands we carry" still listed BioLite. Wyze products were added but not listed.
- **Fix**: Changed BioLite to Wyze in brands list.
- **Prevention**: When product sourcing changes, update all brand references in homepage and about page to match actual product sources.

### Error 42: Workspace root warning from multiple lockfiles
- **Problem**: Next.js detected `D:\site-factory\package-lock.json` and `D:\site-factory\sites\site-004-smart-home\nextjs\package-lock.json`, inferred wrong workspace root, printed warning on every build.
- **Fix**: Added `outputFileTracingRoot: path.join(__dirname)` to `next.config.ts`.
- **Prevention**: When project is nested inside a monorepo-like structure, set `outputFileTracingRoot` explicitly. Consider removing parent-level lockfiles if not needed.

---

## 2026-07-29 Site-006 Men's Jewelry Build Errors & Lessons

### Error 43: Product images did not match products
- **Problem**: thetiebar.com products (ties/pocket squares) were misclassified as earrings/accessories because "stud" matched both tie studs and earring studs. Store 0070/1922 belts/caps were classified as accessories. Images showed completely unrelated products.
- **Fix**: Removed all products from stores 0505/7019 and 0070/1922. Re-fetched from miansai.com, thetiebar.com (filtered), luminox.com. Verified every product's image URL store ID matches its source.
- **Prevention**: After product sourcing, run an image-source audit script that checks each product's image URL Shopify store ID against the expected source store. Reject products where store IDs don't match. Never classify by keyword alone — verify the image belongs to the same product page.

### Error 44: State files drifted from reality (380 vs 69 products)
- **Problem**: build-state.json recorded 380 products (counted variant IDs, not products). Actual product count was 69. Registry only had 3 of 6 sites. Backlog showed all sites as "pending" despite being complete.
- **Fix**: Watchdog agent system created to monitor and auto-repair state file drift. All state files corrected manually, then watchdog takes over.
- **Prevention**: Product count must be computed from unique `slug` fields, not `"id"` occurrences (which include variant IDs). State files must be updated atomically after any pipeline phase completes.

### Error 45: Return policy inconsistency (30-day vs 7-day)
- **Problem**: Refund page said "30-Day Returns", Returns page said nothing about window, product detail page said "7-day", homepage trust strip said "30-Day Returns".
- **Fix**: Unified all surfaces to 7-day return window. Refund policy rewritten with 8 sections. Returns page rewritten with 7 sections including non-returnable items.
- **Prevention**: Define return window in ONE config location (`config/site.ts` → `returnsWindowDays`). All policy pages, product pages, and homepage trust strips must reference this value. Run a cross-page consistency check before deploy.

### Error 46: Fabricated reviews, ratings, and founding story
- **Problem**: Homepage had 6 fabricated customer testimonials with full names and locations. Trust strip showed "4.8/5 Rating — 1,847 verified reviews". Brand story claimed "Founded in 2018 in a 400 sq ft studio in downtown LA". Product detail page had fake "Great quality!" and "Love it" reviews.
- **Fix**: Removed all fabricated reviews. Trust strip changed to quality claims. Product detail page now conditionally renders reviews only when `reviewCount > 0 && reviews.length > 0`. Brand story rewritten to describe materials/construction without fictional history.
- **Prevention**: Never publish review counts, ratings, or testimonials without a real review system. Never fabricate founding stories, team backgrounds, or workshop locations. All claims must be verifiable or omitted.

### Error 47: Unsplash placeholder images used for decorative content
- **Problem**: Homepage hero, categories, brand story, guides, and about page all used Unsplash stock photos instead of real product images. This violates BUILD-STANDARDS which requires real product images from Shopify CDN.
- **Fix**: All Unsplash images replaced with real product images from `products.ts`. Homepage now dynamically loads product images via API and uses them for hero background, category cards, guide covers, and brand story background.
- **Prevention**: Never use Unsplash/Pexels for any site content. All images must come from `cdn.shopify.com` product images or be original photography. If no product image is available for a section, use a design-only layout (gradient, pattern, icon) rather than stock photos.

### Error 48: Cookie banner over-claimed functionality
- **Problem**: Cookie banner stated "serve personalized content and analyze our traffic" and offered "Accept All" / "Decline" buttons, implying analytics and tracking cookies were active. No analytics were actually running.
- **Fix**: Changed to necessary-only mode with single "Got it" button. Text now says "necessary cookies to keep your cart and browsing session working. No tracking or analytics cookies are used at this time."
- **Prevention**: Cookie consent UI must match actual cookie usage. If only necessary cookies are used, don't show Accept/Decline options for analytics. Update cookie banner whenever analytics or tracking is added or removed.

### Error 49: Checkout simulated order completion
- **Problem**: Checkout page allowed filling forms and had a "Place Order" button that could imply real order processing, despite no payment gateway being configured.
- **Fix**: 3-step checkout flow (Contact → Shipping → Review) with demo notice at top. "Place Demo Order" button generates a demo order confirmation with explicit "no payment was processed" disclaimer.
- **Prevention**: Demo stores must never simulate real order completion without a payment gateway. All order-related buttons must be clearly labeled as demo. Order confirmation pages must state "no payment processed".

### Error 50: Policy pages too thin compared to mature DTC brands
- **Problem**: Privacy Policy had 6 sections (no CCPA/GDPR, no data retention, no children's privacy). Terms had 8 sections (no IP, no force majeure, no dispute resolution). Warranty was 30 days (industry standard for jewelry is 1 year). Returns didn't mention non-returnable items. No cross-references between policy pages. No physical mailing address.
- **Fix**: Privacy expanded to 11 sections (CCPA, GDPR, data retention, children's, third-party links). Terms expanded to 14 sections (IP, force majeure, dispute resolution, user accounts, changes). Warranty extended to 1 year. Returns adds non-returnable items + exchanges. All pages cross-reference each other. All pages include physical mailing address.
- **Prevention**: Before deploy, audit policy coverage against mature DTC brands (Mejuri, Grovemade, Todd Snyder). Minimum: Privacy 10+ sections, Terms 12+ sections, Warranty 1 year for jewelry, Returns must list non-returnable items, all pages must cross-reference and include physical address.

### Error 51: Header used `fixed` position causing content overlap
- **Problem**: Header used `position: fixed` which removed it from document flow, causing content to be hidden behind it.
- **Fix**: Changed to `position: sticky` which occupies document flow.
- **Prevention**: Use `sticky` for headers. Only use `fixed` when content has explicit top padding. Test at all viewport widths.

### Error 52: ProductCard heights inconsistent
- **Problem**: Cards with ratings were taller than cards without. Descriptions of varying length caused price positions to misalign across the grid.
- **Fix**: Added `h-full` + `flex flex-col` to card container. Rating row gets `min-h-[18px]` with "New" fallback. Title gets `min-h-[2.5rem]` (2 lines). Description gets `min-h-[2rem]` (2 lines). Price uses `mt-auto` to stick to bottom.
- **Prevention**: ProductCard must use flex column with min-heights for variable content. Always test with products that have different rating/review counts and description lengths.

### Error 53: Product variant titles "Default Title"
- **Problem**: 22 Luminox watch products had variant title "Default Title" from Shopify raw data.
- **Fix**: Replaced all "Default Title" with "One Size".
- **Prevention**: After product generation, run `grep "Default Title" products.ts`. Replace with "One Size" or appropriate variant name. Never display Shopify's "Default Title" to end users.

### Error 54: SVG/icon placeholders instead of real product images on homepage
- **Problem**: After removing Unsplash images, replaced them with lucide-react icon placeholders. Homepage looked unfinished with large icon outlines instead of product photography.
- **Fix**: Homepage now fetches all products via API and uses `useMemo` to extract representative images per category, hero background, brand story background, and guide covers. All decorative sections now show real product images.
- **Prevention**: Never use icon placeholders for visual sections. If real images aren't available at build time, use skeleton loading states that will be replaced when data loads. Homepage should always display real product imagery.

---

## 2026-08-06 Site-013 Yoga & Fitness Accessories Build Errors & Lessons

### Error 101: next/font/google font not in Google Fonts
- **Problem**: Used `General_Sans` from next/font/google but this font doesn't exist in Google Fonts. Dev server returned 500 with "Unknown font `General Sans`".
- **Fix**: Changed to `Outfit` (verified in Google Fonts).
- **Prevention**: Before writing layout.tsx, verify the font exists at fonts.google.com. Safe alternatives: Outfit, DM Sans, Plus Jakarta Sans, Fraunces, Space Grotesk.

### Error 102: Product images must be localized
- **Problem**: All 12 previous sites relied on Shopify CDN URLs for product images. This caused slow loading, unreliable cross-origin requests, and made a Shopify URL optimization function necessary (which then broke).
- **Fix**: Downloaded all 530 images to `public/products/`, rewrote products.ts with local paths. Zero CDN references.
- **Prevention**: SITE-014+ must localize all product images. Run download-images.cjs after generating products.ts. Verify 0 CDN references in final products.ts.

### Error 103: ProductCard images invisible until hover
- **Problem**: ProductCard used `opacity: imgLoaded ? 1 : 0` + `loading="lazy"`. Images outside viewport never triggered onLoad, so opacity stayed 0. Only hover triggered load → appeared as "hover to see image".
- **Fix**: Changed to `loading="eager"`, removed opacity gating, skeleton uses z-index overlay instead. Added `useRef` to check `imgRef.complete` for cached images.
- **Prevention**: First-screen product images must use `loading="eager"`. Skeleton should overlay via z-index, not block via opacity. Always check `imgRef.current?.complete` for browser-cached images.

### Error 104: Shop category switch caused full page refresh
- **Problem**: Category pills used `<Link href="/shop?cat=xxx">` which triggered Next.js full page navigation, losing scroll position and animation state.
- **Fix**: Changed to `<button onClick={() => router.push()}>` + `<AnimatePresence mode="wait">` for smooth transition.
- **Prevention**: In-shop navigation should use `router.push()` + AnimatePresence, not `<Link>`. Link is for cross-page navigation only.

### Error 105: Shopify URL optimization function generated broken URLs
- **Problem**: `shopifyImageUrl()` function inserted `_600x600` suffix incorrectly, producing `.jpgg?v=` (double g) instead of `_600x600.jpg?v=`. All optimized image URLs returned 404.
- **Fix**: Abandoned the optimization function entirely. Switched to image localization (download to public/products/).
- **Prevention**: Don't write custom URL string manipulation for Shopify CDN. Either use original URLs or localize images. If you must optimize, test the output URL with HTTP HEAD before deploying.

### Error 106: PowerShell cannot execute node -e with regex
- **Problem**: `node -e "const m=c.match(/cdn\.shopify\.com[^\"\\]+/g)"` — PowerShell/bash layers ate the backslashes, producing syntax errors.
- **Fix**: Wrote standalone .cjs files instead of inline `node -e` commands.
- **Prevention**: For any node command with regex or complex strings, write a .cjs file. Reserve `node -e` for trivial one-liners without regex.

### Error 107: Image download script timeout with 530 images
- **Problem**: Download script for 530 product images exceeded 10-minute timeout, got killed by the tool runner.
- **Fix**: Made script support resume (skip already-downloaded files). Ran multiple times until all images downloaded.
- **Prevention**: Image download scripts must be idempotent — skip existing files, support multiple runs. Use batch concurrency (8 parallel) with 200ms delay between batches.

### Error 108: Dev server startup wait was 120-180 seconds
- **Problem**: Previous sites waited 120-180 seconds for dev server startup, wasting time. SITE-013's Next.js 15 server actually starts in ~3-5 seconds.
- **Fix**: Reduced to `Start-Sleep -Seconds 15` before first HTTP check. If 200, proceed immediately.
- **Prevention**: Wait 15 seconds, then poll. Don't blindly wait 120-180 seconds. Next.js 15 dev server is fast on warm .next cache.

---

## 2026-08-10 Site-014 Floral Tools Build Errors & Lessons

### Error 109: products.ts must be generated with JSON.stringify
- **Problem**: Hand-concatenated TS string literals in products.ts contained Unicode characters (curly quotes, em-dashes, copyright symbols) that SWC misinterpreted, throwing "Expected unicode escape" on compile. Dev server returned 500 on all routes.
- **Fix**: Rewrote products.ts using `JSON.stringify(data, null, 2)` which properly escapes all Unicode characters.
- **Prevention**: Always use JSON.stringify to generate products.ts. Never hand-concatenate TS string literals with product descriptions that may contain Unicode. The only safe way is `const ts = \`export const allProducts = ${JSON.stringify(products, null, 2)}\``.

### Error 110: ProductCard skeleton z-index blocked images
- **Problem**: Skeleton overlay used z-10 while images used z-[1]. Images loaded correctly but remained invisible because the skeleton sat on top and never hid itself (opacity-based removal left the element in the DOM).
- **Fix**: Changed skeleton to z-0 (bottom layer) and images to z-10 (top layer). Images naturally cover the skeleton once loaded.
- **Prevention**: Skeleton overlays must use z-0 (bottom). Product images must use z-10 (top). Never put skeleton above image in z-order. Use `useEffect` to check `imgRef.current?.complete` for browser-cached images.

### Error 111: Dev server wait time insufficient for large products.ts
- **Problem**: 180 products × ~12,000 lines in products.ts required more SWC compilation time. The v8.0 standard of 15 seconds was not enough — all routes timed out on first check.
- **Fix**: Increased wait to 30 seconds for 150-200 products. Routes then returned 200.
- **Prevention**: Scale dev server wait by products.ts size: ≤80 products = 15s; 80-150 = 20s; 150-200 = 30s; >200 = 45s.

### Error 112: Edit tool produced duplicate code blocks in large scripts
- **Problem**: Using the Edit tool to modify fix-and-generate.cjs, the oldString matched imprecisely, leaving the old code block alongside the new one. This caused products to be pushed twice and category counts to be wrong.
- **Fix**: Read the full file, identified the duplicate block, and removed it with a precise edit.
- **Prevention**: After editing large scripts with the Edit tool, always Read the file to verify no duplicate blocks remain. For large scripts (100+ lines), prefer full rewrite with Write over incremental Edit.

---

## SITE-016 与 16 站工厂收官复盘（2026-09-23）

以下记录来源于 SITE-016 已执行审计/修复，以及本轮对工厂文档、目录、账本的核对。站点修复不代表相同能力已批量迁移到所有站；工厂级待实施项见 v11 复盘。

### Error 113: Tailwind automatic scanning polluted generated CSS
- **Problem**: SITE-016 dev returned 500; generated class candidates contained invalid control characters.
- **Fix**: Explicit `source(none)` and TS/TSX source paths restored compilation.
- **Prevention**: Bound source discovery; exclude build output, dependencies, binary artifacts and QA evidence. Add new directories intentionally.
- **Verify**: Clean dev compilation, production build, browser stylesheet and interaction checks.

### Error 114: Font imports passed while the rendered heading used a system font
- **Problem**: Syne/Archivo imports existed, but ambiguous Tailwind font utilities and variable wiring left the home H1 rendered as Segoe UI Black.
- **Fix**: Separate next/font variables, theme aliases and explicit font-display/font-body utilities; keep compatibility for legacy content.
- **Prevention**: Check actual family application and loaded glyphs, not only the presence of an import or variable.
- **Verify**: Browser font inspection and desktop/mobile typography screenshots.

### Error 115: HTTP 200 hid blocked development JavaScript
- **Problem**: Next 16 served HTML to 127.0.0.1 but blocked dev JS resources; screenshots rendered while quantity buttons did nothing.
- **Fix**: Configure the required loopback allowedDevOrigins and verify script loading.
- **Prevention**: Readiness requires a real client-side state change plus resource/hydration checks.
- **Verify**: Quantity changes, search/filter navigation and cart open/close in the browser.

### Error 116: Structure audits were mistaken for behavioral and visual acceptance
- **Problem**: 153 source-string checks passed despite broken quantities, wrong fonts, low contrast and mobile layouts.
- **Fix**: Add behavior, geometry, axe, production render and negative-route verification alongside the existing baseline.
- **Prevention**: Class names, component names and comments are supporting evidence, not proof of correct output. Do not add tokens merely to satisfy grep.
- **Verify**: Deliberately wrong inputs/fixtures must fail meaningful assertions; reports and process exit codes agree.

### Error 117: Copied category tests returned 200 for the wrong catalog
- **Problem**: Cycling check-routes still tested sim-racing category slugs. Empty category pages returned 200, so 36/36 looked healthy.
- **Fix**: Use the actual cycling categories; verify UI/API category contents and counts.
- **Prevention**: Bind test fixtures to the site's approved category contract and independently check their meaning.
- **Verify**: Real categories return expected products; invalid categories/IDs follow the intended empty/404 contract.

### Error 118: Zero reviews did not remove other invented trust claims
- **Problem**: Homepage retained 30+ brands, 6,000+ tested kilometers, partnerships, test seasons and a precise route story without evidence.
- **Fix**: Replace unsupported claims with catalog/config facts and an explicitly illustrative elevation graphic.
- **Prevention**: Review every business, performance, testing and history claim, not only reviewCount.
- **Verify**: A claim ledger maps visible assertions to actual sources or removes them.

### Error 119: Inferred data looked complete but was factually wrong
- **Problem**: Category/title heuristics produced nylon bags labelled Aluminum Alloy, maintenance tools labelled liquid, and ambiguous brand-name category matches.
- **Fix**: SITE-016 presentation suppresses unsupported fields; v11 requires source-backed data and records raw-data correction as separate work.
- **Prevention**: Unknown is preferable to fabricated precision. Preserve source price/stock and distinguish store pricing rules; never change facts merely to meet quotas.
- **Verify**: Compare representative products and high-ambiguity fields against raw source evidence. Structural audit PASS is not factual certification.

### Error 120: Selected quantity and checkout totals were not preserved end to end
- **Problem**: Selecting three units added one; clearing the cart could also invalidate the completion summary.
- **Fix**: Pass quantity into the store and capture the checkout summary before clearing items.
- **Prevention**: Test concrete variant/quantity/amount invariants through the entire journey, including refresh and completion.
- **Verify**: Quantity 1/3, same/different variants, decrement/remove, persistence and retained totals.

### Error 121: Responsive classes hid intrinsic-size and overflow failures
- **Problem**: Lane names collided with counts, 18 thumbnails shrank into strips, and a 320px FAQ was widened by its topic navigation.
- **Fix**: Rework mobile tracks, use fixed non-shrinking scrollable thumbnails and min-width:0 on the relevant Grid children.
- **Prevention**: Test long real content and short/narrow screens, not only class presence or the homepage.
- **Verify**: Browser bounding boxes, scrollWidth, thumb sizes, dock clearance and actual touch behavior.

### Error 122: Shared color tokens were applied to incompatible surfaces
- **Problem**: Light-theme secondary text and button text were reused on dark Cookie/Toast/cart surfaces; small accent text also missed contrast.
- **Fix**: Use semantic foregrounds per surface and existing darker accent shades for text/controls.
- **Prevention**: Inspect normal, hover, focus and selected states on each surface; preserve brand identity through role-based tokens.
- **Verify**: Actual computed contrast plus keyboard-visible focus and screenshots.

### Error 123: Visible controls lacked semantic and keyboard completeness
- **Problem**: Buttons nested in links, unlabeled thumbnails/quantity controls, disconnected labels, and a cart without Escape/focus management.
- **Fix**: Separate interactions; add labels, state semantics, live regions, focus entry/trap/restore and inert background.
- **Prevention**: Accessibility belongs in the component contract before visual replication.
- **Verify**: Keyboard journey and appropriate automated accessibility checks; automated zero violations is not a blanket certification.

### Error 124: Reduced-motion shortened animation but left content invisible
- **Problem**: CSS duration overrides did not remove Framer Motion's SSR opacity:0 from offscreen reveal content.
- **Fix**: Add JS reduced-motion handling and an explicit CSS visibility/transform fallback.
- **Prevention**: Verify complete static content, not merely the presence of prefers-reduced-motion or absence of running animations.
- **Verify**: Reduced-motion page has all reveal content visible, including sections never scrolled into view.

### Error 125: Streaming/404 assumptions were copied across framework versions
- **Problem**: Earlier SITE-016 handoff records loading/Suspense behavior producing soft 404 or missing initial H1; dev and production behaved differently.
- **Fix**: Preserve the verified static H1 fallback and redirect('/404') workaround for this site.
- **Prevention**: Read installed-version docs and test negative routes in production; do not turn one version-specific workaround into a universal rule.
- **Verify**: Final HTTP status, redirect chain, noindex, initial HTML and hydrated heading count.

### Error 126: Global process killing and arbitrary sleeps became routine operations
- **Problem**: Older prompts killed all node.exe, cleared caches by default and guessed readiness from product counts or fixed waits.
- **Fix**: v11 uses site-owned PID/command-line identification, bounded readiness checks and cause-driven cache handling.
- **Prevention**: Keep commands scoped to the intended workdir, port and process. Service existence must be checked again in a new session.
- **Verify**: Correct process owns the target port and the actual page/interaction is ready; unrelated services are untouched.

### Error 127: Browser harness behavior caused false timeouts and rework
- **Problem**: Optional robots meta reads waited a default 30 seconds on public pages; axe required explicit newContext; browser installation was attempted before fully using available tooling.
- **Fix**: Read optional elements without a waiting locator, create explicit contexts, and verify available browser/tool versions first.
- **Prevention**: Treat the harness as maintained software with bounded waits and reproducible dependencies.
- **Verify**: Missing optional metadata returns immediately; required failures still fail; tool/setup problems are reported as blocked rather than application failures.

### Error 128: Screenshot readiness and eager loading were conflated with product visibility
- **Problem**: Full-page captures taken before reveals/images completed showed blank sections; old guidance prescribed eager loading for every card.
- **Fix**: Scroll/capture deliberately, await image decode and fonts; prioritize only relevant first-screen images and keep other images lazy.
- **Prevention**: Separate loading, layer visibility, animation state and screenshot readiness; use a resource budget rather than blanket eager.
- **Verify**: Cached and uncached images remain visible; complete screenshots contain all intended content without excessive eager requests.

### Error 129: Temporary evidence and root Git status gave false persistence confidence
- **Problem**: Browser scripts used Temp and a fixed local executable; old render tools disappeared. Root gitignore excludes sites while some sites use independent repos.
- **Fix**: Document exact provenance and storage boundaries; persistent QA/version-protection work is a v11 P0 follow-up.
- **Prevention**: Inspect each site's real Git root/ignore/backup and store reproducible tools/evidence with source identifiers.
- **Verify**: A fresh session can locate or restore the toolchain and the exact tested source; clean root status alone is not accepted.

### Error 130: Factory ledgers and summary counters diverged from reality
- **Problem**: Four factory JSON ledgers stopped at 014, nextAvailablePort was 3215, some ports conflicted, and maximum Error ID 112 was reported as 112 records although only 66 headers existed.
- **Fix**: v11 records the observed differences and requires provenance-aware reconciliation before automated allocation.
- **Prevention**: Normalize site identity and derive aggregates; count actual objects/records, not textual IDs or maximum numbering.
- **Verify**: Dry-run and repeated reconciliation detect missing 015/016 and prevent collisions without inventing phase times or PASS results.

### Error 131: Historical standards and whole-site copying propagated obsolete rules
- **Problem**: Documents simultaneously required invented-looking reviews, inferred specs, fixed layouts, old dependencies and contradictory approval/deployment behavior.
- **Fix**: Make BUILD-STANDARDS v11 authoritative, archive v1, introduce stable handoff/prompt entries and mark conflicting historical documents.
- **Prevention**: Reuse a versioned technical foundation with site-specific configuration; validate inherited scripts and examples before reuse.
- **Verify**: New-site smoke contains no original brand/category/company/port residue and respects the chosen lockfile/API version.

### Error 132: Construction completion was reported as business readiness
- **Problem**: READY_FOR_DEPLOY and a card form were treated as proof of operational payment/auth/mail; deleting preview wording obscured capability rather than integrating services.
- **Fix**: v11 separates construction, frontend verification, service integration, launch readiness and live deployment; SITE-016 completion messages no longer claim email delivery.
- **Prevention**: Record actual service mode and require service-result evidence for real-world confirmations. Policy length, payment logos and local UI success do not establish operational capability.
- **Verify**: Reported status and customer-facing actions match real integration; historical frontend PASS is never relabeled as live service proof.

### Error 133: Hand-built sites bypassed the state machine, leaving no build-state.json
- **Problem**: SITE-015/016 were built by hand (not via factory-scheduler), so no per-site build-state.json existed; watchdog stateConsistency flagged them BLOCKING even after ledger backfill.
- **Fix**: reconcile-ledgers.mjs generates an imported completed state (currentPhase READY_FOR_DEPLOY, all phases completed) stamped with migration time and an importedBy marker — never fabricated historical phase timestamps.
- **Prevention**: Route every new site through the scheduler, or require an import path that writes a truthful build-state.json; mark imported provenance so downstream knows it was not machine-built.
- **Verify**: watchdog --status reports stateConsistency PASS across all 16 sites; re-run reconcile dry-run shows zero drift.

### Error 134: QA toolchain hard-coded Temp paths and a fixed Chrome executable
- **Problem**: Browser scripts lived under Temp\opencode and launched a hard-coded C:\Users\...\chrome.exe; a fresh session or machine could not reproduce audits.
- **Fix**: Migrated to qa/browser-audit/ with a shared browser.cjs that auto-detects the newest Playwright Chromium (BROWSER_EXECUTABLE override) and env-parameterized AUDIT_URL/AUDIT_PRODUCT_ID/AUDIT_BRAND_FONT/etc.
- **Prevention**: Persist QA tooling in the repo; resolve external binaries by discovery or env, never absolute user paths.
- **Verify**: npm run smoke against a running site returns 200s with zero console errors on a clean checkout after npm install.

### Error 135: Next.js version drift between template and shipped sites
- **Problem**: sop/site-template targeted Next ^15 with "lint": "next lint" (removed in Next 16) while SITE-016 shipped Next 16.3.1; copying the template propagates a broken baseline.
- **Fix**: Added versioned baseline sop/site-template/templates/nextjs-16/ with exact pinned versions (no caret) and SITE_SLUG/PORT placeholders; provenance recorded in BASELINE.md. Old template left untouched.
- **Prevention**: Never edit a released baseline in place; bump to nextjs-17/ etc., pin exact versions, and verify a fresh scaffold builds green before marking current.
- **Verify**: A new scaffold from nextjs-16 installs and builds green; lint uses eslint . not next lint.

### Error 136: Acceptance criteria hard-coded per category instead of derived from site config
- **Problem**: Audit scripts embedded fixed category counts and product slugs, so each new site needed bespoke checks and drifted from its own config.
- **Fix**: services/acceptance-contract/validate.mjs parses the site's config/site.ts to derive categories/domain, then asserts routes, /api categories+products, per-category counts, and a 404 probe — parameterized, not hard-coded.
- **Prevention**: Drive acceptance from the site's declared config; keep per-category numbers as data, not code.
- **Verify**: validate.mjs against SITE-016 passes 28/28 and emits a JSON report; pointing it at another site derives that site's expectations.
