import { existsSync } from "node:fs";
import process from "node:process";
import { Pool } from "pg";
import { properties } from "../src/data/seed.ts";
import { hashPassword } from "../src/lib/password.ts";

if (existsSync(".env")) process.loadEnvFile?.(".env");

const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD;
if (!adminEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) {
  throw new Error("Set a valid ADMIN_EMAIL before seeding.");
}
if (!adminPassword || Buffer.byteLength(adminPassword) < 12) {
  throw new Error("Set an ADMIN_PASSWORD of at least 12 bytes before seeding.");
}
if (!process.env.SESSION_SECRET || Buffer.byteLength(process.env.SESSION_SECRET) < 32) {
  throw new Error("Set a SESSION_SECRET of at least 32 bytes before seeding.");
}

const pool = new Pool();
const client = await pool.connect();
const seedProperties = properties.slice(0, 10);

try {
  await client.query("BEGIN");

  for (const [index, property] of seedProperties.entries()) {
    const referenceNumber = property.referenceNumber || `TEM-${String(index + 1).padStart(3, "0")}`;
    await client.query(
      `INSERT INTO properties (
        id, slug, reference_number, title, title_am, description, description_am,
        category, type, status, price_etb, price_per_sqm_etb,
        price_range_min_etb, price_range_max_etb, city, sub_city, neighborhood,
        size_sqm, bedrooms, bathrooms, source_area_label, amenities, amenities_am,
        featured, verified, published_at, updated_at, source_url,
        meta_title_en, meta_title_am, meta_description_en, meta_description_am
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16,
        $17, $18, $19, $20, $21, $22::jsonb, $23::jsonb, $24, $25, $26, $27, $28,
        $29, $30, $31, $32
      )
      ON CONFLICT (id) DO NOTHING`,
      [
        property.id,
        property.id.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
        referenceNumber,
        property.title,
        property.titleAm,
        property.description,
        property.descriptionAm,
        property.category,
        property.type,
        property.status,
        property.priceETB,
        property.pricePerSqmETB ?? null,
        property.priceRangeETB?.min ?? null,
        property.priceRangeETB?.max ?? null,
        property.location.city,
        property.location.subCity,
        property.location.neighborhood,
        property.specs.sizeSqm,
        property.specs.bedrooms,
        property.specs.bathrooms,
        property.sourceAreaLabel ?? null,
        JSON.stringify(property.amenities),
        JSON.stringify(property.amenitiesAm ?? []),
        property.featured,
        property.verified,
        property.publishedAt ? new Date(property.publishedAt) : null,
        property.updatedAt ? new Date(property.updatedAt) : null,
        property.sourceUrl,
        property.title,
        property.titleAm,
        property.description.slice(0, 300),
        property.descriptionAm.slice(0, 300),
      ],
    );

    const imageCount = await client.query(
      "SELECT 1 FROM property_images WHERE property_id = $1 LIMIT 1",
      [property.id],
    );
    if (!imageCount.rowCount) {
      for (const [position, url] of property.images.entries()) {
        await client.query(
          `INSERT INTO property_images (property_id, url, alt_text, alt_text_am, position)
           VALUES ($1, $2, $3, $4, $5)`,
          [property.id, url, property.title, property.titleAm, position],
        );
      }
    }
  }

  const adminResult = await client.query("SELECT id, email FROM users ORDER BY created_at LIMIT 1");
  if (!adminResult.rows[0]) {
    await client.query(
      "INSERT INTO users (email, password_hash) VALUES ($1, $2)",
      [adminEmail, hashPassword(adminPassword)],
    );
    console.info(`Created the single admin account for ${adminEmail}.`);
  } else if (adminResult.rows[0].email.toLowerCase() !== adminEmail) {
    throw new Error("A different admin account already exists; seed will not replace its credentials.");
  } else {
    console.info(`Admin account ${adminEmail} already exists; its password was not changed.`);
  }

  await client.query("COMMIT");
  console.info(`Seeded ${seedProperties.length} property listings and their local images.`);
} catch (error) {
  await client.query("ROLLBACK");
  console.error("Database seed failed.", error);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
