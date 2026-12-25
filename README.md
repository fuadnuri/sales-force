# Real estate website template

A multilingual, search-friendly real estate site built with Next.js, Payload CMS and PostgreSQL. It ships configured for Temer Properties (English and Amharic).

## Use it for a new client

Everything client-specific lives in `src/client/`:

The header menu is `menu.ts`, the project portfolio `projects.ts`, and the News, Blog, team and jobs pages `pages.ts`. A page with no entries stays out of search engines.


| File | What to change |
| --- | --- |
| `config.ts` | Name, tagline, description, logo text, languages, currency, price bands, theme colors, images |
| `copy/en.ts`, `copy/am.ts` | Marketing wording that mentions the company or city |
| `seed.ts` | Company profile, contact details, FAQs, legal text for a new database |
| `properties.json` | Starting listings (delete the entries for an empty catalog) |

Then replace the images in `public/images/`, set a new `.env`, and give the database a new name (`PGDATABASE`).

To add a language: add it to `locales` in `config.ts`, create `src/i18n/<code>.ts` and `src/client/copy/<code>.ts`, register both in `src/i18n/index.ts`, and add its `siteContent` in `seed.ts`. The typecheck fails until the dictionary exists. The seed script imports listing text in English and Amharic only; enter other languages in `/admin`.

## Run it

```bash
cp .env.example .env   # then set the passwords and secrets
npm ci
docker compose up -d db
npm run db:migrate     # creates the CMS database
npm run db:seed        # creates the tables, listings and admin account
npm run dev            # http://localhost:3000
```

For the Docker build of the site: `docker compose up -d --build web`, then open `http://localhost:4173`.

Set `APP_ORIGIN` to the public address of the site. Canonical links, the sitemap, social previews and form origin checks all use it, so a wrong value hurts search ranking and blocks form submissions.

The schema is pushed by the seed script and `npm run dev`, not by the production server. Run `npm run db:seed` against the production database after changing CMS collections.

## Layout

```
src/client/       per-client configuration, wording and seed data
src/features/     properties, catalog, inquiries, content, seo, admin, site
src/components/   layout, shared and page components
src/i18n/         generic interface wording
src/collections/  CMS data model (with src/globals/)
src/app/          routes
```

## SEO

Each page has its own title, description, canonical URL and `hreflang` links, and the server sets the page language. The site serves `/sitemap.xml`, `/robots.txt`, a web manifest, a social preview card (`/og`), and structured data for the agency, listings, breadcrumbs and FAQs. Filtered search results are not indexed. After launch, submit the sitemap in Google Search Console.

## Admin

Sign in at `/admin` with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from the seed. Manage listings, photos, inquiries, listing reports, the company profile and page text there. Anonymous writes go only through `/api/leads` and `/api/listing-reports`, which validate input and check the request origin.

Checks: `npm run typecheck` and `npm run build`.
