import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import properties from "../src/data/properties.json" with { type: "json" };
import { Pool } from "pg";
import { getPayload } from "payload";
import config from "../payload.config.ts";
import { companyProfile } from "../src/data/seed.ts";

if (existsSync(".env")) process.loadEnvFile?.(".env");

const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD;
if (!adminEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) {
  throw new Error("Set a valid ADMIN_EMAIL before seeding Payload.");
}
if (!adminPassword || Buffer.byteLength(adminPassword) < 12) {
  throw new Error("Set an ADMIN_PASSWORD of at least 12 bytes before seeding Payload.");
}

const payload = await getPayload({ config });
const legacyPool = new Pool();
const legacyTableExists = async (table) => {
  const result = await legacyPool.query("SELECT to_regclass($1) AS table_name", [`public.${table}`]);
  return Boolean(result.rows[0]?.table_name);
};
const nullableNumber = (value) => value === null || value === undefined ? null : Number(value);
const normalizedDate = (value) => value instanceof Date ? value.toISOString() : value || undefined;

async function loadLegacyProperties() {
  if (!await legacyTableExists("properties")) return [];
  if (!await legacyTableExists("property_images")) {
    const result = await legacyPool.query("SELECT * FROM properties ORDER BY created_at");
    return result.rows.map((row) => ({ ...row, images: [] }));
  }
  const result = await legacyPool.query(`
    SELECT p.*,
      COALESCE(
        json_agg(json_build_object(
          'url', pi.url,
          'altText', pi.alt_text,
          'altTextAm', pi.alt_text_am
        ) ORDER BY pi.position) FILTER (WHERE pi.id IS NOT NULL),
        '[]'::json
      ) AS images
    FROM properties p
    LEFT JOIN property_images pi ON pi.property_id = p.id
    GROUP BY p.id
    ORDER BY p.created_at
  `);
  return result.rows;
}

async function loadLegacyContent() {
  if (!await legacyTableExists("content_blocks")) return new Map();
  const result = await legacyPool.query("SELECT * FROM content_blocks");
  return new Map(result.rows.map((row) => [row.content_key, row]));
}

function mediaPathFor(url) {
  if (url.startsWith("/images/")) return path.resolve("public", url.slice(1));
  if (url.startsWith("/api/uploads/") || url.startsWith("/api/media/")) {
    return path.join(process.env.PAYLOAD_UPLOAD_DIR || path.resolve("data/uploads"), path.basename(url));
  }
  return null;
}

async function getMedia(url, altText, cache) {
  if (cache.has(url)) return cache.get(url);
  const filePath = mediaPathFor(url);
  if (!filePath || !existsSync(filePath)) return null;
  const previous = await payload.find({
    collection: "media",
    where: { sourcePath: { equals: url } },
    limit: 1,
    depth: 0,
  });
  const media = previous.docs[0] || await payload.create({
    collection: "media",
    data: { alt: altText, sourcePath: url },
    filePath,
  });
  cache.set(url, media.id);
  return media.id;
}

function legacyImages(row) {
  return Array.isArray(row?.images)
    ? row.images.filter((image) => image && typeof image.url === "string")
    : [];
}

function propertyData(source, legacy, gallery, index) {
  const priceRangeMin = nullableNumber(legacy?.price_range_min_etb) ?? source.priceRangeETB?.min;
  const priceRangeMax = nullableNumber(legacy?.price_range_max_etb) ?? source.priceRangeETB?.max;
  const amenitiesEn = Array.isArray(legacy?.amenities) ? legacy.amenities : source.amenities || [];
  const amenitiesAm = Array.isArray(legacy?.amenities_am) ? legacy.amenities_am : source.amenitiesAm || amenitiesEn;
  const location = legacy
    ? { city: legacy.city, subCity: legacy.sub_city, neighborhood: legacy.neighborhood }
    : { city: source.location.city, subCity: source.location.subCity, neighborhood: source.location.neighborhood };
  const specs = {
    bedrooms: Number(legacy?.bedrooms ?? source.specs.bedrooms),
    bathrooms: Number(legacy?.bathrooms ?? source.specs.bathrooms),
    areaSqm: nullableNumber(legacy?.size_sqm) ?? source.specs.sizeSqm,
  };
  const category = legacy?.category || source.category;
  const refCode = legacy?.reference_number || source.referenceNumber || `TEM-${String(index + 1).padStart(3, "0")}`;
  const slug = legacy?.slug || source.id.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  return {
    slug,
    refCode,
    priceETB: nullableNumber(legacy?.price_etb) ?? source.priceETB ?? undefined,
    pricePerSqmETB: nullableNumber(legacy?.price_per_sqm_etb) ?? source.pricePerSqmETB,
    ...(priceRangeMin === undefined && priceRangeMax === undefined
      ? {}
      : { priceRangeETB: { min: priceRangeMin ?? undefined, max: priceRangeMax ?? undefined } }),
    category,
    propertyType: legacy?.type || source.type,
    status: legacy?.status || source.status,
    featured: Boolean(legacy?.featured ?? source.featured),
    location,
    bedrooms: specs.bedrooms,
    bathrooms: specs.bathrooms,
    areaSqm: specs.areaSqm ?? undefined,
    sourceAreaLabel: legacy?.source_area_label || source.sourceAreaLabel,
    amenities: amenitiesEn.map((name) => ({ name: String(name) })),
    gallery,
    verified: Boolean(legacy?.verified ?? source.verified),
    publishedAt: normalizedDate(legacy?.published_at ?? source.publishedAt),
    sourceUrl: legacy?.source_url || source.sourceUrl || "",
    title: legacy?.title || source.title,
    description: legacy?.description || source.description,
    metaTitle: legacy?.meta_title_en || source.title,
    metaDescription: legacy?.meta_description_en || source.description.slice(0, 300),
    titleAm: legacy?.title_am || source.titleAm || source.title,
    descriptionAm: legacy?.description_am || source.descriptionAm || source.description,
    amenitiesAm: amenitiesAm.map((name) => ({ name: String(name) })),
    metaTitleAm: legacy?.meta_title_am || source.titleAm || source.title,
    metaDescriptionAm: legacy?.meta_description_am || source.descriptionAm?.slice(0, 300) || source.description.slice(0, 300),
  };
}

async function seedProperties() {
  const legacyRows = await loadLegacyProperties();
  const legacyById = new Map(legacyRows.map((row) => [row.id, row]));
  const mediaCache = new Map();
  const legacyPropertyIds = new Map();

  for (const [index, source] of properties.entries()) {
    const legacy = legacyById.get(source.id);
    const images = legacyImages(legacy);
    const urls = images.length ? images.map((image) => image.url) : source.images;
    const gallery = [];
    for (const url of urls) {
      const image = images.find((item) => item.url === url);
      const mediaId = await getMedia(url, image?.altText || source.title, mediaCache);
      if (mediaId !== null) gallery.push(mediaId);
    }

    const data = propertyData(source, legacy, gallery, index);
    const existing = await payload.find({
      collection: "properties",
      where: { refCode: { equals: data.refCode } },
      limit: 1,
      depth: 0,
    });
    const property = existing.docs[0] || await payload.create({
      collection: "properties",
      locale: "en",
      data: {
        slug: data.slug,
        refCode: data.refCode,
        priceETB: data.priceETB,
        pricePerSqmETB: data.pricePerSqmETB,
        priceRangeETB: data.priceRangeETB,
        category: data.category,
        propertyType: data.propertyType,
        status: data.status,
        featured: data.featured,
        location: data.location,
        bedrooms: data.bedrooms,
        bathrooms: data.bathrooms,
        areaSqm: data.areaSqm,
        sourceAreaLabel: data.sourceAreaLabel,
        amenities: data.amenities,
        description: data.description,
        gallery: data.gallery,
        verified: data.verified,
        publishedAt: data.publishedAt,
        sourceUrl: data.sourceUrl,
        title: data.title,
        metaTitle: data.metaTitle,
        metaDescription: data.metaDescription,
      },
    });

    if (!existing.docs[0]) {
      await payload.update({
        collection: "properties",
        id: property.id,
        locale: "am",
        data: {
          title: data.titleAm,
          description: data.descriptionAm,
          amenities: data.amenitiesAm,
          metaTitle: data.metaTitleAm,
          metaDescription: data.metaDescriptionAm,
        },
      });
    }
    legacyPropertyIds.set(source.id, property.id);
  }
  console.info(`Imported ${properties.length} property records into Payload without overwriting existing listings.`);
  return legacyPropertyIds;
}

function text(value, fallback = "") {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

async function seedGlobals(contentBlocks) {
  const profileBlock = contentBlocks.get("company.profile");
  const profileMetadata = profileBlock?.metadata || {};
  const existingProfile = await payload.findGlobal({ slug: "salesperson-profile", locale: "en" });
  if (!existingProfile.phone) {
    await payload.updateGlobal({
      slug: "salesperson-profile",
      locale: "en",
      data: {
        name: text(profileBlock?.title_en, companyProfile.name),
        title: text(profileMetadata.titleEn, companyProfile.title),
        biography: text(profileBlock?.body_en, companyProfile.biography),
        phone: text(profileMetadata.phone, companyProfile.phone),
        whatsapp: text(profileMetadata.whatsapp, companyProfile.whatsapp),
        email: typeof profileMetadata.email === "string" ? profileMetadata.email : undefined,
        officeAddress: text(profileMetadata.officeAddress, companyProfile.officeAddress),
        website: text(profileMetadata.website, companyProfile.website),
        foundedInEC: text(profileMetadata.foundedInEC, companyProfile.foundedInEC),
        completedProjects: Number(profileMetadata.completedProjects ?? companyProfile.completedProjects),
        deliveredUnits: Number(profileMetadata.deliveredUnits ?? companyProfile.deliveredUnits),
      },
    });
    await payload.updateGlobal({
      slug: "salesperson-profile",
      locale: "am",
      data: {
        name: text(profileBlock?.title_am, companyProfile.nameAm || companyProfile.name),
        title: text(profileMetadata.titleAm, companyProfile.titleAm || companyProfile.title),
        biography: text(profileBlock?.body_am, companyProfile.biographyAm || companyProfile.biography),
        officeAddress: companyProfile.officeAddress,
      },
    });
  }

  const homeBlock = contentBlocks.get("page.home");
  const aboutBlock = contentBlocks.get("page.about");
  const existingContent = await payload.findGlobal({ slug: "site-content", locale: "en" });
  if (!existingContent.homeTitle) {
    await payload.updateGlobal({
      slug: "site-content",
      locale: "en",
      data: {
        homeTitle: text(homeBlock?.title_en, "Find a place that feels like home"),
        homeCopy: text(homeBlock?.body_en, "Explore properties listed by Temer Properties across Addis Ababa."),
        aboutTitle: text(aboutBlock?.title_en, "Thoughtful guidance for your next move"),
        aboutCopy: text(aboutBlock?.body_en, "A local property team helping people make confident decisions in Addis Ababa."),
        faqs: [
          { question: "Can I arrange a property viewing?", answer: "Yes. Send a viewing request from a listing and our team will contact you." },
          { question: "Are the listed prices current?", answer: "Prices and availability can change. Contact our team to confirm the latest details." },
        ],
        privacyPolicy: "We use the details you provide only to respond to property inquiries and reports. This local demonstration site does not use advertising trackers.",
        termsOfUse: "Property details are provided for demonstration and should be confirmed with the sales team before making a decision.",
      },
    });
    await payload.updateGlobal({
      slug: "site-content",
      locale: "am",
      data: {
        homeTitle: "እንደ ቤት የሚሰማዎትን ቦታ ያግኙ",
        homeCopy: "በአዲስ አበባ የTemer Properties ንብረቶችን ያስሱ።",
        aboutTitle: "ለቀጣይ እርምጃዎ ጥንቃቄ የተሞላበት መመሪያ",
        aboutCopy: "በአዲስ አበባ በእርጋታ የንብረት ውሳኔ እንዲያደርጉ የሚረዳ የአካባቢ ቡድን።",
        faqs: [
          { question: "የንብረት ጉብኝት ማዘጋጀት እችላለሁ?", answer: "አዎ። ከንብረቱ ገጽ የጉብኝት ጥያቄ ይላኩ፤ ቡድናችን ያነጋግርዎታል።" },
          { question: "የተዘረዘሩት ዋጋዎች ወቅታዊ ናቸው?", answer: "ዋጋና ተገኝነት ሊቀየሩ ይችላሉ። የቅርብ ጊዜ መረጃ ለማረጋገጥ ቡድናችንን ያነጋግሩ።" },
        ],
        privacyPolicy: "ለንብረት ጥያቄዎችዎና ሪፖርቶችዎ ምላሽ ለመስጠት የሚያቀርቡትን መረጃ ብቻ እንጠቀማለን። ይህ የሙከራ ድረ-ገጽ የማስታወቂያ መከታተያ አይጠቀምም።",
        termsOfUse: "የንብረት መረጃዎች ለማሳያ የቀረቡ ናቸው፤ ውሳኔ ከመውሰድዎ በፊት ከሽያጭ ቡድኑ ጋር ያረጋግጡ።",
      },
    });
  }
}

async function seedAdmin() {
  const existing = await payload.find({ collection: "users", limit: 1, depth: 0 });
  if (existing.docs.length) {
    console.info("Payload admin already exists; its password was not changed.");
    return;
  }
  await payload.create({
    collection: "users",
    data: { email: adminEmail, password: adminPassword },
    overrideAccess: true,
  });
  console.info("Created the single Payload admin account from the private environment.");
}

async function migrateLegacyLeads(propertyIds) {
  if (!await legacyTableExists("leads")) return;
  const leads = await legacyPool.query("SELECT * FROM leads ORDER BY created_at");
  const notesByLead = new Map();
  if (await legacyTableExists("lead_notes")) {
    const notes = await legacyPool.query("SELECT lead_id, note, created_at FROM lead_notes ORDER BY created_at");
    for (const note of notes.rows) {
      const list = notesByLead.get(note.lead_id) || [];
      list.push({ body: note.note, createdAt: normalizedDate(note.created_at) });
      notesByLead.set(note.lead_id, list);
    }
  }
  const followUpsByLead = new Map();
  if (await legacyTableExists("follow_ups")) {
    const followUps = await legacyPool.query("SELECT lead_id, note, due_at, completed_at, cancelled_at FROM follow_ups ORDER BY due_at");
    for (const followUp of followUps.rows) {
      const list = followUpsByLead.get(followUp.lead_id) || [];
      list.push({
        dueAt: normalizedDate(followUp.due_at),
        note: followUp.note,
        status: followUp.cancelled_at ? "cancelled" : followUp.completed_at ? "complete" : "pending",
      });
      followUpsByLead.set(followUp.lead_id, list);
    }
  }
  const statusMap = {
    interested: "qualified",
    successfully_sold_rented: "won",
    follow_up_required: "contacted",
    not_interested: "lost",
  };
  let migrated = 0;
  for (const lead of leads.rows) {
    const legacyId = String(lead.id);
    const existing = await payload.find({
      collection: "leads",
      where: { legacyId: { equals: legacyId } },
      limit: 1,
      depth: 0,
    });
    if (existing.docs.length) continue;
    const status = statusMap[lead.status] || lead.status;
    const validStatuses = ["new_inquiry", "contacted", "qualified", "viewing_scheduled", "viewing_completed", "negotiation", "won", "lost", "closed"];
    await payload.create({
      collection: "leads",
      data: {
        legacyId,
        kind: lead.kind,
        subject: lead.subject,
        fullName: lead.full_name,
        phone: lead.phone,
        email: lead.email || undefined,
        ...(propertyIds.has(lead.property_id) ? { property: propertyIds.get(lead.property_id) } : {}),
        propertyTitle: lead.property_title,
        refCode: lead.reference_number,
        preferredContact: lead.preferred_contact,
        message: lead.message || "",
        locale: "en",
        status: validStatuses.includes(status) ? status : "new_inquiry",
        notes: notesByLead.get(lead.id) || [],
        followUps: followUpsByLead.get(lead.id) || [],
        utmSource: lead.utm_source || undefined,
        utmMedium: lead.utm_medium || undefined,
        utmCampaign: lead.utm_campaign || undefined,
      },
      overrideAccess: true,
    });
    migrated += 1;
  }
  console.info(`Copied ${migrated} legacy customer inquiries into Payload.`);
}

async function migrateLegacyReports(propertyIds) {
  if (!await legacyTableExists("listing_reports")) return;
  const reports = await legacyPool.query("SELECT * FROM listing_reports ORDER BY created_at");
  let migrated = 0;
  for (const report of reports.rows) {
    const legacyId = String(report.id);
    const existing = await payload.find({
      collection: "listing-reports",
      where: { legacyId: { equals: legacyId } },
      limit: 1,
      depth: 0,
    });
    if (existing.docs.length) continue;
    await payload.create({
      collection: "listing-reports",
      data: {
        legacyId,
        ...(propertyIds.has(report.property_id) ? { property: propertyIds.get(report.property_id) } : {}),
        propertyTitle: report.property_title,
        refCode: report.reference_number,
        fullName: report.full_name,
        phone: report.phone,
        issue: report.issue,
        details: report.details,
        locale: "en",
        status: report.status,
      },
      overrideAccess: true,
    });
    migrated += 1;
  }
  console.info(`Copied ${migrated} legacy listing reports into Payload.`);
}

try {
  const contentBlocks = await loadLegacyContent();
  const propertyIds = await seedProperties();
  await seedGlobals(contentBlocks);
  await seedAdmin();
  await migrateLegacyLeads(propertyIds);
  await migrateLegacyReports(propertyIds);
  console.info("Payload seed and idempotent legacy data import completed.");
} catch (error) {
  console.error("Payload seed failed.", error);
  process.exitCode = 1;
} finally {
  await legacyPool.end();
  await payload.db.pool.end();
}
