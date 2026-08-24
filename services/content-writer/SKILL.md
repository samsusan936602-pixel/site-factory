# Content Writer Agent — SKILL.md

## Role
Enriches product data with AI-generated descriptions, SEO titles, and structured data.

## Input Contract
- `--site <siteDir>`: Path to site directory
- `--product <productId>` (optional): Target specific product only
- Reads: `data/products.json` or `lib/data/products.ts`

## Output Contract
- Updates `data/products.json` with enriched fields
- Generates `public/json-ld/product-<id>.json` for each product
- Writes `content-writer-report.json` to siteDir root
- Console output: enriched count, total count, errors

## Quality Gates

### Description Generation (7 category templates)
- `tea`: Rich flavor descriptions, estate sourcing
- `coffee`: Roast profile, bean origin, tasting notes
- `supplements`: Wellness benefits, ingredient purity
- `home`: Space transformation, material quality
- `jewelry`: Craftsmanship, light interaction, versatility
- `pet`: Comfort, safety, durability focus
- `default`: Generic premium quality template

### SEO Title
- Format: `{product.title} | {siteName}`
- Max length: 60 characters (truncate with `...`)

### Meta Description
- Format: `Shop {title}. Premium {category}. ${price}. Free shipping over $50. 7-day returns.`
- Max length: 160 characters

### JSON-LD Structured Data
- Schema.org Product type
- Fields: name, description, brand, offers (price, currency, availability), aggregateRating

## Integration
- Called by: `factory-scheduler.mjs` in `phaseSelfReview()`
- Command: `node services/content-writer/generate.mjs --site <siteDir>`
- Timeout: 60 seconds
- **Non-blocking**: Failures produce warnings, not errors

## Quality Bar
- Description minimum: 50 characters
- No duplicate descriptions across products
- JSON-LD must validate against schema.org/Product
