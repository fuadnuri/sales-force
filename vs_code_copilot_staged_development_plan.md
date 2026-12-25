# Real Estate Sales & Digital Marketing Website
## VS Code Copilot — Staged Development Specification & Prompt Guide

**Project:** Bilingual (English / Amharic) Real Estate Sales & Digital Marketing Platform  
**Prepared for:** VS Code Copilot (Workspace / Agent / Chat)  
**Currency:** Ethiopian Birr (`ETB`)  
**Market Focus:** Ethiopia (Addis Ababa & regional cities, sub-cities, neighborhoods)  

---

## How to Use This File with VS Code Copilot

1. Place this file in the root of your project repository as `VSCODE_COPILOT_STAGED_PLAN.md`.
2. Work strictly **one stage at a time**. Do **not** let Copilot install Stage 3 third-party packages during Stage 1 or Stage 2.
3. For each stage, copy the **Copilot Prompt** block into VS Code Copilot Chat/Agent.
4. Run the **Stage UAT Checklist** at the end of that stage. Once every checkbox passes, commit your code to Git and proceed to the next stage.

---

## Recommended Repository Architecture

```text
/
├── VSCODE_COPILOT_STAGED_PLAN.md
├── .env.example
├── src/
│   ├── app/ or pages/          # Routes & layouts
│   ├── components/             # Reusable UI, property cards, modals, charts
│   ├── data/                   # Stage 1 local seed data (properties, leads, content)
│   ├── i18n/                   # English (en) & Amharic (am) translation dictionaries
│   ├── lib/                    # Auth, analytics tracker, UTM parser, validation, DB
│   ├── types/                  # TypeScript interfaces
│   └── styles/                 # Mobile-first CSS
├── public/                     # Static assets & local sample property photos
└── tests/                      # UAT / unit / integration checks per stage
```

### Core Stack Guidelines
* **Stage 1:** Zero third-party runtime dependencies. Use native HTML5/CSS3/TypeScript (or your base framework's built-in APIs only) + local JSON/in-memory/localStorage persistence.
* **Stage 2:** Full production application functionality using self-hosted/native database, session auth, internal event tracking, internal chart rendering (native SVG/Canvas), and bilingual CMS.
* **Stage 3:** External integrations only (GA4, Google Search Console, GTM, Meta Pixel, interactive third-party Maps, external SMTP/Email API, cloud image optimization).

---

## STAGE 1: Core Platform (Zero Third-Party Dependencies)

### Objective
Build a clean, fast, mobile-first, **zero-third-party-runtime** real estate website and basic admin prototype. Everything runs locally using native web APIs, TypeScript types, local seed data, and `localStorage` so you can test the entire layout, navigation, search, and lead capture flow immediately.

### Strict Rules for Stage 1
* **NO** Google Analytics, GTM, Meta Pixel, or external tracking scripts.
* **NO** Google Maps / Mapbox embeds (use a clean native location summary card with coordinates/placeholder map box).
* **NO** external UI icon packs, chart libraries, or CSS frameworks unless already part of your starter template—prefer native CSS/SVG.
* **NO** external email/SMS providers (store submissions locally and show in-app confirmation).

### Stage 1 Deliverables & Requirements
1. **Site Structure & Pages**
   * Home Page (brand hero, quick search bar, featured properties, salesperson highlight)
   * Properties for Sale catalog
   * Properties for Rent catalog
   * Property Detail Page (gallery, specs, ETB price, reference number, location card, direct CTA buttons: `Call Now` via `tel:`, `WhatsApp` via `https://wa.me/...`, `Request a Viewing`, related properties)
   * Search Results view
   * About / Personal Salesperson Profile (bio, experience, photo, phone, WhatsApp, email, office address, social links)
   * Contact Us page
   * Report an Inaccurate Listing page
   * Privacy Policy & Terms of Use pages
   * Basic Admin Dashboard shell (password-gated using a local demo session)

2. **Property Listing Schema (Seed Data)**
   Include 8–12 realistic Ethiopian listings (apartments, houses, villas, commercial, land) with:
   * `id`, `referenceNumber` (e.g., `RE-AA-2026-001`)
   * `title`, `description`
   * `category` (`sale` | `rent`)
   * `type` (`apartment` | `house` | `villa` | `commercial` | `land`)
   * `status` (`available` | `sold` | `rented` | `unavailable`)
   * `priceETB` (formatted clearly as `ETB 12,500,000`)
   * `location` (`city`, `subCity`, `neighborhood`)
   * `specs` (`sizeSqm`, `bedrooms`, `bathrooms`)
   * `amenities` (array of strings)
   * `images` (local gallery array with interactive lightbox/switcher)
   * `featured` (boolean)
   * `verified` (boolean)
   * `publishedAt`, `updatedAt`

3. **Search & Multi-Criteria Filtering**
   * Filter by: Location (City, Sub-city, Neighborhood), Price Range (min/max ETB), Category (For Sale / For Rent), Property Type, Bedrooms, Size ($m^2$), and Key Amenities.
   * Client-side instant filtering with clean empty-state messaging.

4. **Customer Inquiry Capture (Local Persistence)**
   * Inquiry form on Property Detail Pages and Contact Page capturing: full name, phone number, email (optional), interested property title & reference number, preferred contact method (`Phone Call` | `WhatsApp` | `Email`), message, and auto timestamp.
   * Save submissions to `localStorage` and display them in the Admin Dashboard.

5. **Basic English (`en`) / Amharic (`am`) Toggle**
   * Simple native dictionary switcher covering navigation, buttons, labels, and form placeholders while keeping pricing in `ETB`.

### Copy-Paste VS Code Copilot Prompt — Stage 1

```text
You are building Stage 1 of the "Real Estate Sales & Digital Marketing Website" defined in VSCODE_COPILOT_STAGED_PLAN.md.

CRITICAL CONSTRAINT:
- Do NOT install or use ANY third-party runtime packages (no GA4, no GTM, no Meta Pixel, no Google Maps, no external email SDKs, no chart libraries, no external icon CDNs).
- Use only native web APIs, clean modular TypeScript/JavaScript, semantic HTML, responsive mobile-first CSS, and localStorage/seed data.

Build the complete Stage 1 implementation:
1. All public pages: Home, Properties for Sale, Properties for Rent, Property Detail, Search Results, About/Salesperson Profile, Contact Us, Report a Listing, Privacy Policy, Terms of Use.
2. Realistic Ethiopian property seed data (10 listings across Bole, Kazanchis, Old Airport, CMC, Ayat, Sarbet, etc.) priced in ETB with full specs, reference numbers, amenities, and verification badges.
3. Multi-criteria search & filter engine (city/sub-city/neighborhood, min/max ETB price, sale/rent, property type, bedrooms, size in sqm, amenities).
4. Property Detail page with interactive image gallery (no external library), location summary card (map placeholder ready for Stage 3), related properties, and thumb-friendly Call Now, WhatsApp, and Request a Viewing actions.
5. Customer Inquiry Form and Report a Listing Form persisting to localStorage with validation and timestamps.
6. Basic English / Amharic (አማርኛ) language toggle using a local dictionary.
7. Clean, accessible, mobile-first styling with clear CSS variables.

When done, list the files created and exact commands to run and test Stage 1 locally.
```

### Stage 1 UAT Testing Checklist
* [ ] App builds and runs with zero third-party runtime dependencies or network requests to external CDNs/trackers.
* [ ] Home, Sale, Rent, Detail, Search, About, Contact, Report Listing, Privacy Policy, and Terms pages all load cleanly on mobile and desktop.
* [ ] Every property displays ETB pricing, unique reference number, location, specs, amenities, and timestamps.
* [ ] Multi-criteria filtering works accurately individually and in combination.
* [ ] Image gallery switches photos smoothly without third-party plugins.
* [ ] Inquiry form validates inputs, records timestamps, and persists new inquiries in `localStorage`.
* [ ] `Call Now` (`tel:`) and `WhatsApp` links are properly formatted and thumb-friendly on mobile.
* [ ] English / Amharic toggle updates navigation and core UI labels without breaking ETB formatting.

**Gate:** Do not start Stage 2 until all Stage 1 checks pass.

---

## STAGE 2: Complete Internal Functionality (Full-Stack App, Still No External Marketing/Map Vendors)

### Objective
Upgrade Stage 1 from a local prototype into a **complete, database-backed, production-ready real estate sales & marketing platform**. Every requirement from the specification—CRUD, full lead pipeline, follow-up reminders, complete bilingual CMS, internal analytics, UTM campaign tracking, KPI dashboard, charts, notifications, and security—must work end-to-end **before** connecting third-party marketing/map vendors in Stage 3.

### Strict Rules for Stage 2
* **NO** Google Analytics 4, Google Search Console, GTM, or Meta Pixel yet.
* **NO** third-party map embeds yet (keep the clean map placeholder component ready for Stage 3 injection).
* All analytics, charts, notifications, and UTM tracking must be **first-party** (stored in your own database and rendered with native SVG/Canvas components).

### Stage 2 Deliverables & Requirements
1. **Persistent Database & Authentication**
   * Replace `localStorage` with a real database schema (`users`, `properties`, `property_images`, `leads`, `lead_notes`, `follow_ups`, `listing_reports`, `analytics_events`, `content_blocks`, `notifications`).
   * Secure single-user admin login with hashed passwords, HTTP-only session cookies, CSRF protection, and protected `/admin` routes.

2. **Complete Administrative Dashboard (3 Core Areas)**
   * **Property Management:** Add, edit, delete listings; upload & reorder photos; update ETB pricing; toggle status (`Available`, `Sold`, `Rented`, `Unavailable`); toggle `Featured` and `Verified` badges; automatic `updatedAt` timestamps.
   * **Customer & Lead Management:** Full Lead Pipeline with all 9 required statuses:
     1. `New Inquiry`
     2. `Contacted`
     3. `Interested`
     4. `Viewing Scheduled`
     5. `Viewing Completed`
     6. `Negotiation`
     7. `Successfully Sold / Rented`
     8. `Follow-up Required`
     9. `Not Interested`
     * Chronological communication history & follow-up notes per lead.
     * Follow-up scheduling with due dates, overdue alerts, and priority filters.
   * **Website & Content Management:** Full bilingual (`en` / `am`) content editing for page copy, property titles/descriptions/amenity labels, salesperson profile details, contact information, and system messages.

3. **First-Party Analytics, Interaction & UTM Tracking**
   * Capture and persist internal events in `analytics_events`:
     * Page views, unique visitors (anonymous first-party cookie/session ID), sessions, device type (`mobile`, `desktop`, `tablet`), new vs. returning visitor, engagement time.
     * Property-level metrics: views, unique viewers, photo gallery interactions.
     * Conversion events: `call_click`, `whatsapp_click`, `inquiry_submit`, `viewing_request`, `search_filter_use`, `featured_property_click`.
     * **UTM Parameter Capture:** Parse and store `utm_source`, `utm_medium`, `utm_campaign` (Google, Facebook, Instagram, WhatsApp, Direct, Referral, Paid) on session start and attribute them to submitted leads.

4. **Sales Performance & Analytics Dashboard (Native SVG/Canvas Charts)**
   * Real-time KPI cards:
     * Total Visitors, Website Sessions, Property Views, New Inquiries, Call Clicks, WhatsApp Clicks, Viewing Requests, Active Leads, Scheduled Viewings, Successful Sales, Lead Conversion Rate.
   * Interactive date-range filters (`7d`, `30d`, `90d`, `All Time`, custom range).
   * Visual charts: traffic trends, monthly visitor growth, property popularity rankings, inquiry volume, lead source/UTM breakdown, and monthly sales progress.

5. **In-App Notifications & Reminders**
   * Automated dashboard notification center for:
     * New customer inquiry submissions
     * New property viewing requests
     * Scheduled follow-up reminders & overdue follow-up alerts
     * Daily/weekly performance summary snapshots
   * Abstracted notification dispatcher interface (`NotificationService`) ready for Stage 3 external email delivery.

6. **Trust, Transparency, SEO & Privacy Readiness**
   * Cookie consent notice storing user preference (ready to gate Stage 3 trackers).
   * Automated SEO-friendly URLs/slugs and dynamic metadata per property.
   * Listing verification badges and `Report an Inaccurate Listing` workflow surfaced in Admin.
   * Database backup export utility inside Admin (JSON/CSV dump).

### Copy-Paste VS Code Copilot Prompt — Stage 2

```text
You are building Stage 2 of the "Real Estate Sales & Digital Marketing Website" defined in VSCODE_COPILOT_STAGED_PLAN.md.

CRITICAL CONSTRAINT:
- Implement 100% of the functional requirements using our own backend/database and first-party code.
- Do NOT add Google Analytics 4, Google Search Console, GTM, Meta Pixel, Google Maps embeds, or external email APIs yet (that is Stage 3). Keep clean adapter/hook points so Stage 3 integrations drop in cleanly.

Upgrade Stage 1 to complete Stage 2 functionality:
1. Full database schema and API layer for properties, property_images, leads, lead_notes, follow_ups, listing_reports, analytics_events, content_blocks, notifications, and admin users.
2. Secure single-user admin authentication (hashed passwords, protected routes, HTTP-only session cookie).
3. Complete Admin Dashboard with:
   - Property Management CRUD (photo upload/reorder, ETB pricing, status toggles, featured/verified toggles).
   - Lead Management Pipeline (all 9 required statuses), communication history, follow-up notes, scheduled reminders, overdue filters.
   - Bilingual (English / Amharic) Website & Content Management for all pages, profile info, and properties.
4. First-party Analytics & UTM Engine recording page views, unique visitors, sessions, device types, property gallery interactions, call/WhatsApp clicks, viewing requests, search usage, and UTM parameters (source/medium/campaign) attributed to leads.
5. Sales KPI & Visual Analytics Dashboard displaying all 11 required KPIs and date-range filterable charts built natively (SVG/Canvas).
6. In-app notification center for new inquiries, viewing requests, upcoming/overdue follow-ups, and periodic summaries, plus a clean NotificationService interface for Stage 3 email integration.
7. Cookie consent banner (saving consent preference for Stage 3), SEO-friendly URLs/meta tags, Report a Listing admin review queue, and database export/backup tool.

When done, provide migration/seed commands, admin test login setup, and a summary of all API routes.
```

### Stage 2 UAT Testing Checklist
* [ ] Admin login rejects invalid credentials and protects all `/admin` pages and API routes.
* [ ] Admin can create, edit, reorder photos, update ETB price, toggle availability/featured/verified, and delete a property; changes reflect immediately on public pages.
* [ ] Submitting an inquiry creates a lead in `New Inquiry` status, triggers a dashboard notification, and preserves UTM parameters from the URL.
* [ ] Admin can move a lead through all 9 pipeline stages, log notes, and schedule a follow-up reminder that triggers an overdue alert when past due.
* [ ] Clicking Call, WhatsApp, Viewing Request, or Gallery photos increments first-party analytics events immediately.
* [ ] All 11 KPIs and visual charts update accurately across different date ranges.
* [ ] Bilingual English/Amharic CMS edits reflect across navigation, property details, forms, and notifications.
* [ ] Cookie consent banner saves preferences properly.
* [ ] Report an Inaccurate Listing submission appears in the Admin queue.
* [ ] Database backup export downloads clean data.

**Gate:** Do not start Stage 3 until all Stage 2 checks pass.

---

## STAGE 3: Third-Party Integrations & Production Hardening

### Objective
Connect external marketing, analytics, mapping, email, and cloud optimization services **cleanly on top of Stage 2** using environment variables and consent gating. The site must degrade gracefully if any API key is missing or if a visitor declines cookies.

### Stage 3 Deliverables & Requirements
1. **Google Analytics 4 (GA4) — *Standard Integration***
   * Load GA4 only when `NEXT_PUBLIC_GA4_MEASUREMENT_ID` (or equivalent env var) is set **and** user cookie consent is granted.
   * Mirror first-party events to GA4: `page_view`, `view_item` (property view), `click_call`, `click_whatsapp`, `generate_lead` (inquiry submit), `request_viewing`, `search`.

2. **Google Search Console — *Standard Integration***
   * Support verification meta tag via env variable (`GOOGLE_SITE_VERIFICATION`).
   * Auto-generate dynamic `sitemap.xml` (including English/Amharic routes and active property URLs) and `robots.txt`.

3. **Google Tag Manager (GTM) — *Optional / Scope-Defined***
   * Feature-flagged via `GTM_CONTAINER_ID` env variable and gated by cookie consent.
   * Push structured `dataLayer` events matching Stage 2 interaction events.

4. **Meta Pixel — *Optional / Scope-Defined***
   * Feature-flagged via `META_PIXEL_ID` env variable and gated by marketing cookie consent.
   * Fire `PageView`, `ViewContent`, `Contact` (Call/WhatsApp), and `Lead` (inquiry/viewing request) events.

5. **Interactive Area Map Provider**
   * Replace the Stage 1/2 map placeholder on Property Detail pages with an interactive embedded map (e.g., Google Maps Embed / Leaflet / OpenStreetMap) driven by property coordinates or neighborhood fallback.

6. **Automated Email Notifications**
   * Plug an SMTP/email provider (e.g., Resend, SendGrid, Nodemailer SMTP) into Stage 2's `NotificationService` interface for:
     * New customer inquiry alerts
     * New viewing request alerts
     * Daily/weekly performance summary digests
     * Overdue follow-up reminder emails

7. **Media Optimization & Production Security**
   * Automated image optimization/compression pipeline for fast Ethiopian mobile network loading.
   * HTTPS/SSL enforcement headers, HSTS, Content Security Policy (CSP) allowing only configured third-party domains, and automated scheduled database backup cron/script.

### Environment Variables Template (`.env.example`)
```env
# App & Security
APP_URL=https://yourdomain.com
DATABASE_URL=
SESSION_SECRET=

# Stage 3: Standard Analytics & SEO
GA4_MEASUREMENT_ID=
GOOGLE_SITE_VERIFICATION=

# Stage 3: Optional Marketing Integrations
GTM_CONTAINER_ID=
META_PIXEL_ID=

# Stage 3: Maps
MAPS_API_KEY=

# Stage 3: Email Notifications
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
NOTIFICATION_FROM_EMAIL=
ADMIN_ALERT_EMAIL=
```

### Copy-Paste VS Code Copilot Prompt — Stage 3

```text
You are building Stage 3 of the "Real Estate Sales & Digital Marketing Website" defined in VSCODE_COPILOT_STAGED_PLAN.md.

Integrate the third-party services cleanly into our working Stage 2 architecture without breaking any first-party functionality. Every integration MUST be controlled by environment variables and fail gracefully if unconfigured.

Implement:
1. Consent-gated Google Analytics 4 (GA4) forwarding page_view, property view, call click, whatsapp click, inquiry submit, viewing request, and search events.
2. Google Search Console verification meta tag + dynamic sitemap.xml (with bilingual URLs and active listings) + robots.txt.
3. Optional feature-flagged Google Tag Manager (GTM) dataLayer integration and Meta Pixel event forwarding (both gated by cookie consent).
4. Interactive embedded area map on Property Detail Pages replacing the placeholder, with clean fallback to the location summary card if no API key/coordinates exist.
5. External email adapter plugged into Stage 2's NotificationService for new inquiries, viewing requests, overdue follow-ups, and periodic summary emails.
6. Mobile-first image optimization pipeline, production security headers (SSL/HSTS/CSP), and automated database backup script/documentation.
7. Update .env.example with clear comments for every variable.

When done, list how to test each integration safely in staging mode and verify cookie-consent gating works.
```

### Stage 3 UAT Testing Checklist
* [ ] With no third-party env vars set, the app runs identically to Stage 2 with zero console errors.
* [ ] Declining cookies prevents GA4, GTM, and Meta Pixel scripts from loading.
* [ ] Accepting cookies loads configured trackers and fires real-time events for property views, Call clicks, WhatsApp clicks, inquiries, and viewing requests.
* [ ] `/sitemap.xml`, `/robots.txt`, and Google Search Console verification tag render validly.
* [ ] Property Detail page displays an interactive map and gracefully falls back if coordinates/keys are absent.
* [ ] Submitting an inquiry sends a real email alert to the salesperson inbox while still recording the in-app notification.
* [ ] Property images load quickly on simulated slow mobile connections (3G/4G).
* [ ] Security headers and automated backup script pass verification.

---

## Final Release Sign-Off
* [ ] Stage 1 UAT Passed
* [ ] Stage 2 UAT Passed
* [ ] Stage 3 UAT Passed
* [ ] Client Final Acceptance (Fuad Nuri → Eden)