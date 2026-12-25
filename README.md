# Temer Properties

A bilingual real estate website built with the Next.js App Router, React, TypeScript, and a first-party PostgreSQL database.

## Docker setup

1. Copy `.env.example` to `.env`. Replace the database password, session secret, admin email, and admin password with unique values. Keep `.env` private and never commit it.
2. Install project dependencies with `npm ci`.
3. Start the database and wait until it is healthy:

   ```bash
   docker compose up -d db
   ```

4. Apply migrations and create the initial records:

   ```bash
   npm run db:migrate
   npm run db:seed
   ```

5. Build and start the website:

   ```bash
   docker compose up -d --build web
   ```

Open `http://localhost:4173`. Sign in at `/admin/login` with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` values used when seeding. The password is stored as a salted scrypt hash; it is not passed to the web container. A later seed run will not reset an existing admin password.

Stop the containers with `docker compose down`. The named PostgreSQL volume persists across restarts. Do not remove it unless you intentionally want to delete the database.

## Local development

With the same `.env` file and a running database:

```bash
npm run db:migrate
npm run db:seed
npm run dev
```

Open `http://localhost:3000`. Set `APP_ORIGIN=http://localhost:3000` in `.env` when using this URL.

## Public and admin routes

- Public pages: `/en` and `/am`, followed by `/sale`, `/rent`, `/search`, `/property/[id]`, `/about`, `/salesperson`, `/contact`, `/report`, `/privacy`, and `/terms`.
- Admin sign-in: `/admin/login`.
- Protected admin inbox: `/admin`. Property CRUD: `/admin/properties`; lead pipeline: `/admin/leads`; bilingual CMS: `/admin/content`; listing report review: `/admin/reports`; database export: `/admin/backup`. The legacy `/admin-preview` path redirects to the protected inbox.
- Public property API: `GET /api/properties` (supports catalog filter query parameters) and `GET /api/properties/[id]` (accepts a property slug or id).
- Public forms: `POST /api/leads` and `POST /api/listing-reports`.
- Admin session: `GET|POST|DELETE /api/admin/session`.
- Protected admin APIs: property list/create/update/delete, photo upload, lead status/history/follow-up management, listing-report review, bilingual content updates, and JSON/CSV backup export under `/api/admin/*`.

All state-changing requests require a same-origin `Origin` header. Admin sessions use random opaque tokens in HTTP-only, SameSite=Strict cookies; only a SHA-256 token digest is stored in PostgreSQL. Login uses scrypt password hashes and limits repeated failures.

## Database

Versioned SQL migrations are in `migrations/`. They define users, properties, property images, leads, lead notes, follow-ups, listing reports, first-party analytics events, bilingual content blocks, notifications, admin sessions, and login-attempt records. Later migrations add property slugs and SEO fields for public canonical URLs and page metadata.

The seed script inserts the first 10 listings from the approved Stage 2 catalog and their local illustrations. It also creates the single admin account on an empty database from the credentials in `.env`. The seed script is idempotent and does not change an existing admin password.

The web app stores form submissions in PostgreSQL and exposes them only inside the protected admin area. Photo uploads are stored in the persistent `property_uploads` Docker volume and served by the app. No Google Analytics, GTM, Meta Pixel, Google Maps, external email API, or third-party tracking is included. The consent banner stores the visitor's choice in a first-party cookie; it does not enable tracking.

## Stage 4 admin walkthrough

Sign in at `/admin/login` using the `ADMIN_EMAIL` and `ADMIN_PASSWORD` values in your private `.env` file.

1. **Property CRUD and photos:** Open `/admin/properties`, select a listing, edit its title, ETB price, status, featured/verified flags, or bilingual descriptions, then save. Upload a JPEG/PNG/WebP photo (maximum 8 MB), use Move up/Move down to reorder the gallery, and save again. Open the public slug URL to verify the changes. Use Add property to create a listing and Delete to remove a selected listing.
2. **Lead pipeline:** Open `/admin/leads`. Move a lead among the nine pipeline statuses. Add a chronological communication note. Schedule a follow-up for a past date and select Overdue follow-ups; complete/cancel future follow-ups from the same card.
3. **Bilingual CMS:** Open `/admin/content`, change the homepage title/copy in English and Amharic, then check `/en` and `/am`. Update the About introduction and the company profile/contact details; check `/en/about`, `/am/about`, `/en/salesperson`, and the public footer/contact page.
4. **Listing report review:** Submit a sample report at `/en/report`, open `/admin/reports`, filter the queue, then move it to Under review, Resolved, or Dismissed.
5. **SEO metadata:** In `/admin/properties`, change a property's slug and English/Amharic meta titles and descriptions. Save, visit the new `/[locale]/property/[slug]` URL, and inspect its title, description, and canonical link in the page source. The legacy property-ID URL redirects to the current canonical slug.
6. **Cookie consent:** Clear the `temer_cookie_consent` cookie for the site and reload a public page. Choose Accept or Necessary only, reload, and confirm the banner stays dismissed while the cookie value persists.
7. **Database backup:** Open `/admin/backup` and download JSON and CSV exports. Confirm records are present and that password hashes and session tokens are not exported.
8. **Access control:** Sign out, visit `/admin/properties` and `/api/admin/leads`; the page redirects to sign-in and the API returns `401`. Invalid login attempts are rejected and rate-limited.

Run `npm run typecheck` and `npm run build` for static checks. Apply new SQL files in order with `npm run db:migrate`.
