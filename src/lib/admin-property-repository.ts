import "server-only";

import { randomUUID } from "node:crypto";
import type { PoolClient } from "pg";
import { getDatabasePool } from "@/lib/db";
import { ApiInputError } from "@/lib/api-input";

const categories = ["sale", "rent"] as const;
const types = ["apartment", "house", "villa", "commercial", "land"] as const;
const statuses = ["available", "negotiation", "reserved", "sold", "rented", "unavailable"] as const;

export interface AdminPropertyInput {
  referenceNumber: string;
  title: string;
  titleAm: string;
  description: string;
  descriptionAm: string;
  category: (typeof categories)[number];
  type: (typeof types)[number];
  status: (typeof statuses)[number];
  priceETB: number | null;
  pricePerSqmETB: number | null;
  priceRangeMinETB: number | null;
  priceRangeMaxETB: number | null;
  city: string;
  subCity: string | null;
  neighborhood: string;
  sizeSqm: number | null;
  bedrooms: number;
  bathrooms: number;
  sourceAreaLabel: string | null;
  amenities: string[];
  amenitiesAm: string[];
  images: string[];
  featured: boolean;
  verified: boolean;
  publishedAt: Date | null;
  sourceUrl: string;
  slug: string;
  metaTitleEn: string;
  metaTitleAm: string;
  metaDescriptionEn: string;
  metaDescriptionAm: string;
}

function requiredText(body: Record<string, unknown>, key: string, maximum = 300): string {
  if (typeof body[key] !== "string") throw new ApiInputError(`${key} is required.`);
  const value = body[key].trim();
  if (!value || value.length > maximum) throw new ApiInputError(`${key} is required and must be under ${maximum} characters.`);
  return value;
}

function optionalText(body: Record<string, unknown>, key: string, maximum = 300): string | null {
  const value = body[key];
  if (value === null || value === undefined || value === "") return null;
  if (typeof value !== "string" || value.trim().length > maximum) throw new ApiInputError(`${key} is invalid.`);
  return value.trim();
}

function optionalMoney(body: Record<string, unknown>, key: string): number | null {
  const value = body[key];
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < 0) throw new ApiInputError(`${key} must be a non-negative whole number.`);
  return number;
}

function nonNegativeNumber(body: Record<string, unknown>, key: string, fallback = 0): number {
  const value = body[key];
  if (value === "" || value === null || value === undefined) return fallback;
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0 || number > 1_000_000_000) {
    throw new ApiInputError(`${key} must be a non-negative number.`);
  }
  return number;
}

function nonNegativeInteger(body: Record<string, unknown>, key: string, fallback = 0): number {
  const value = body[key];
  if (value === "" || value === null || value === undefined) return fallback;
  const number = Number(value);
  if (!Number.isInteger(number) || number < 0 || number > 1000) {
    throw new ApiInputError(`${key} must be a non-negative whole number.`);
  }
  return number;
}

function textList(value: unknown, key: string): string[] {
  if (!Array.isArray(value) || value.length > 50) throw new ApiInputError(`${key} must be a list of at most 50 items.`);
  return value.map((item) => {
    if (typeof item !== "string" || !item.trim() || item.trim().length > 120) {
      throw new ApiInputError(`${key} contains an invalid item.`);
    }
    return item.trim();
  });
}

function propertyImages(value: unknown): string[] {
  if (!Array.isArray(value) || value.length < 1 || value.length > 30) {
    throw new ApiInputError("A property must have between 1 and 30 images.");
  }
  const allowed = value.map((image) => {
    if (
      typeof image !== "string" ||
      image.length > 300 ||
      image.startsWith("//") ||
      image.includes("..") ||
      !/^\/(?:images\/[a-zA-Z0-9_-]+\.(?:svg|png|jpe?g|webp)|api\/uploads\/[a-f0-9-]+\.(?:png|jpe?g|webp))$/.test(image)
    ) {
      throw new ApiInputError("Only first-party property image paths are allowed.");
    }
    return image;
  });
  return [...new Set(allowed)];
}

function buildSlug(rawSlug: string, title: string, id: string): string {
  const slugSource = (rawSlug || title)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 100);
  return slugSource || `property-${id.slice(0, 8)}`;
}

function optionalDate(body: Record<string, unknown>, key: string): Date | null {
  const value = body[key];
  if (!value) return null;
  if (typeof value !== "string") throw new ApiInputError(`${key} is invalid.`);
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new ApiInputError(`${key} is invalid.`);
  return date;
}

export function parseAdminPropertyInput(body: Record<string, unknown>, id: string): AdminPropertyInput {
  const title = requiredText(body, "title", 200);
  const category = body.category;
  const type = body.type;
  const status = body.status;
  if (!categories.includes(category as (typeof categories)[number])) throw new ApiInputError("Choose a valid property category.");
  if (!types.includes(type as (typeof types)[number])) throw new ApiInputError("Choose a valid property type.");
  if (!statuses.includes(status as (typeof statuses)[number])) throw new ApiInputError("Choose a valid property status.");

  const min = optionalMoney(body, "priceRangeMinETB");
  const max = optionalMoney(body, "priceRangeMaxETB");
  if (min !== null && max !== null && min > max) throw new ApiInputError("The minimum price must not exceed the maximum price.");
  const sourceUrl = optionalText(body, "sourceUrl", 1000);
  if (sourceUrl && !/^https:\/\/temerpropertieset\.com(?:\/|$)/i.test(sourceUrl)) {
    throw new ApiInputError("The source URL must use the official Temer Properties website.");
  }

  const amenities = textList(body.amenities ?? [], "amenities");
  const amenitiesAm = textList(body.amenitiesAm ?? [], "amenitiesAm");
  return {
    referenceNumber: requiredText(body, "referenceNumber", 60),
    title,
    titleAm: requiredText(body, "titleAm", 200),
    description: requiredText(body, "description", 5000),
    descriptionAm: requiredText(body, "descriptionAm", 5000),
    category: category as AdminPropertyInput["category"],
    type: type as AdminPropertyInput["type"],
    status: status as AdminPropertyInput["status"],
    priceETB: optionalMoney(body, "priceETB"),
    pricePerSqmETB: optionalMoney(body, "pricePerSqmETB"),
    priceRangeMinETB: min,
    priceRangeMaxETB: max,
    city: requiredText(body, "city", 120),
    subCity: optionalText(body, "subCity", 120),
    neighborhood: requiredText(body, "neighborhood", 120),
    sizeSqm: body.sizeSqm === null || body.sizeSqm === "" ? null : nonNegativeNumber(body, "sizeSqm"),
    bedrooms: nonNegativeInteger(body, "bedrooms"),
    bathrooms: nonNegativeInteger(body, "bathrooms"),
    sourceAreaLabel: optionalText(body, "sourceAreaLabel", 120),
    amenities,
    amenitiesAm,
    images: propertyImages(body.images),
    featured: body.featured === true,
    verified: body.verified === true,
    publishedAt: optionalDate(body, "publishedAt"),
    sourceUrl: sourceUrl || "https://temerpropertieset.com/projects/",
    slug: buildSlug(typeof body.slug === "string" ? body.slug : "", title, id),
    metaTitleEn: optionalText(body, "metaTitleEn", 200) || title,
    metaTitleAm: optionalText(body, "metaTitleAm", 200) || requiredText(body, "titleAm", 200),
    metaDescriptionEn: optionalText(body, "metaDescriptionEn", 300) || requiredText(body, "description", 5000).slice(0, 300),
    metaDescriptionAm: optionalText(body, "metaDescriptionAm", 300) || requiredText(body, "descriptionAm", 5000).slice(0, 300),
  };
}

async function writeImages(client: PoolClient, propertyId: string, images: string[], title: string, titleAm: string) {
  await client.query("DELETE FROM property_images WHERE property_id = $1", [propertyId]);
  for (const [position, url] of images.entries()) {
    await client.query(
      `INSERT INTO property_images (property_id, url, alt_text, alt_text_am, position)
       VALUES ($1, $2, $3, $4, $5)`,
      [propertyId, url, title, titleAm, position],
    );
  }
}

export async function createProperty(body: Record<string, unknown>): Promise<string> {
  const id = `temer-${randomUUID()}`;
  const input = parseAdminPropertyInput(body, id);
  const client = await getDatabasePool().connect();
  try {
    await client.query("BEGIN");
    await client.query(
      `INSERT INTO properties (
        id, slug, reference_number, title, title_am, description, description_am,
        category, type, status, price_etb, price_per_sqm_etb,
        price_range_min_etb, price_range_max_etb, city, sub_city, neighborhood,
        size_sqm, bedrooms, bathrooms, source_area_label, amenities, amenities_am,
        featured, verified, published_at, source_url, meta_title_en, meta_title_am,
        meta_description_en, meta_description_am
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,
        $20,$21,$22::jsonb,$23::jsonb,$24,$25,$26,$27,$28,$29,$30,$31
      )`,
      propertyValues(id, input),
    );
    await writeImages(client, id, input.images, input.title, input.titleAm);
    await client.query("COMMIT");
    return id;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

function propertyValues(id: string, input: AdminPropertyInput) {
  return [
    id, input.slug, input.referenceNumber, input.title, input.titleAm, input.description,
    input.descriptionAm, input.category, input.type, input.status, input.priceETB,
    input.pricePerSqmETB, input.priceRangeMinETB, input.priceRangeMaxETB, input.city,
    input.subCity, input.neighborhood, input.sizeSqm, input.bedrooms, input.bathrooms,
    input.sourceAreaLabel, JSON.stringify(input.amenities), JSON.stringify(input.amenitiesAm),
    input.featured, input.verified, input.publishedAt, input.sourceUrl, input.metaTitleEn,
    input.metaTitleAm, input.metaDescriptionEn, input.metaDescriptionAm,
  ];
}

export async function updateProperty(id: string, body: Record<string, unknown>): Promise<boolean> {
  const input = parseAdminPropertyInput(body, id);
  const client = await getDatabasePool().connect();
  try {
    await client.query("BEGIN");
    const result = await client.query(
      `UPDATE properties SET
        slug=$2, reference_number=$3, title=$4, title_am=$5, description=$6,
        description_am=$7, category=$8, type=$9, status=$10, price_etb=$11,
        price_per_sqm_etb=$12, price_range_min_etb=$13, price_range_max_etb=$14,
        city=$15, sub_city=$16, neighborhood=$17, size_sqm=$18, bedrooms=$19,
        bathrooms=$20, source_area_label=$21, amenities=$22::jsonb, amenities_am=$23::jsonb,
        featured=$24, verified=$25, published_at=$26, source_url=$27,
        meta_title_en=$28, meta_title_am=$29, meta_description_en=$30,
        meta_description_am=$31, updated_at=NOW()
       WHERE id=$1`,
      propertyValues(id, input),
    );
    if (!result.rowCount) {
      await client.query("ROLLBACK");
      return false;
    }
    await writeImages(client, id, input.images, input.title, input.titleAm);
    await client.query("COMMIT");
    return true;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function deleteProperty(id: string): Promise<boolean> {
  const result = await getDatabasePool().query("DELETE FROM properties WHERE id = $1", [id]);
  return Boolean(result.rowCount);
}
