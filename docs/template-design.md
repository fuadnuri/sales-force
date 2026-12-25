# Real estate template design

Goal: start a site for a new real estate client by editing one folder, with strong technical SEO.

## Approaches considered
1. **Config-driven real estate template (chosen).** Simple, keeps property-specific search markup.
2. Generic catalog for any vertical. More work, weaker structured data.
3. Shared package plus one app per client. Only pays off with many clients maintained at once.

## Shape
- `src/client/`: everything per client (`config.ts`, `copy/<locale>.ts`, `seed.ts`, `properties.json`).
- `src/features/<feature>/`: properties, catalog, inquiries, content, seo, admin.
- `src/components/`: layout, shared and page components.
- `src/i18n/`: generic interface strings; client copy overrides them.
- Languages, currency, theme colors and price bands come from config. Records are fetched in one locale at a time.
- SEO: server-rendered `lang`, canonical and hreflang, per-page metadata, sitemap, robots, manifest, social image, JSON-LD.

## Removed
The pre-CMS admin screens and their database code, and the old SQL tables. Data in an existing old database is still imported by the seed script.
