import "server-only";

import type { Media as PayloadMedia, Property as PayloadProperty } from "@/payload-types";
import type { Language } from "@/i18n";
import type { Property } from "@/types";
import { getPayloadClient } from "@/lib/payload";

const fallbackImage = "/images/exterior.svg";

function mediaUrl(value: number | PayloadMedia): string | null {
  return typeof value === "number" ? null : value.url || null;
}

function toProperty(english: PayloadProperty, amharic: PayloadProperty): Property {
  const galleries = (english.gallery || [])
    .map(mediaUrl)
    .filter((url): url is string => url !== null);
  const englishAmenities = (english.amenities || []).map((item) => item.name);
  const amharicAmenities = (amharic.amenities || []).map((item) => item.name);
  const priceRange = english.priceRangeETB;
  const min = priceRange?.min ?? null;
  const max = priceRange?.max ?? null;

  return {
    id: String(english.id),
    slug: english.slug,
    referenceNumber: english.refCode,
    title: english.title,
    titleAm: amharic.title || english.title,
    description: english.description,
    descriptionAm: amharic.description || english.description,
    category: english.category,
    type: english.propertyType,
    status: english.status,
    priceETB: english.priceETB ?? null,
    ...(english.pricePerSqmETB == null ? {} : { pricePerSqmETB: english.pricePerSqmETB }),
    ...(min == null || max == null ? {} : { priceRangeETB: { min, max } }),
    location: {
      city: english.location.city,
      subCity: english.location.subCity || null,
      neighborhood: english.location.neighborhood,
    },
    specs: {
      sizeSqm: english.areaSqm ?? null,
      bedrooms: english.bedrooms,
      bathrooms: english.bathrooms,
    },
    ...(english.sourceAreaLabel ? { sourceAreaLabel: english.sourceAreaLabel } : {}),
    amenities: englishAmenities,
    amenitiesAm: amharicAmenities,
    images: galleries.length ? galleries : [fallbackImage],
    featured: Boolean(english.featured),
    verified: Boolean(english.verified),
    ...(english.metaTitle ? { metaTitleEn: english.metaTitle } : {}),
    ...(amharic.metaTitle ? { metaTitleAm: amharic.metaTitle } : {}),
    ...(english.metaDescription ? { metaDescriptionEn: english.metaDescription } : {}),
    ...(amharic.metaDescription ? { metaDescriptionAm: amharic.metaDescription } : {}),
    publishedAt: english.publishedAt || english.createdAt || null,
    updatedAt: english.updatedAt || null,
    sourceUrl: english.sourceUrl || "",
  };
}

export async function listProperties(locale: Language = "en"): Promise<Property[]> {
  const payload = await getPayloadClient();
  const [active, other] = await Promise.all([
    payload.find({ collection: "properties", locale, fallbackLocale: "en", depth: 1, limit: 500, sort: "-createdAt" }),
    payload.find({ collection: "properties", locale: locale === "en" ? "am" : "en", fallbackLocale: "en", depth: 1, limit: 500, sort: "-createdAt" }),
  ]);
  const otherById = new Map(other.docs.map((property) => [property.id, property]));
  return active.docs
    .map((property) => {
      const otherProperty = otherById.get(property.id) || property;
      return locale === "en"
        ? toProperty(property, otherProperty)
        : toProperty(otherProperty, property);
    })
    .sort((left, right) => Number(right.featured) - Number(left.featured));
}

async function findProperty(value: string, locale: Language) {
  const payload = await getPayloadClient();
  const bySlug = await payload.find({
    collection: "properties",
    where: { slug: { equals: value } },
    locale,
    fallbackLocale: "en",
    depth: 1,
    limit: 1,
  });
  if (bySlug.docs[0]) return bySlug.docs[0];
  if (!/^\d+$/.test(value)) return null;
  return payload.findByID({
    collection: "properties",
    id: Number(value),
    locale,
    fallbackLocale: "en",
    depth: 1,
    disableErrors: true,
  });
}

export async function getPropertyBySlugOrId(value: string, locale: Language = "en"): Promise<Property | null> {
  const [active, other] = await Promise.all([
    findProperty(value, locale),
    findProperty(value, locale === "en" ? "am" : "en"),
  ]);
  if (!active) return null;
  return locale === "en"
    ? toProperty(active, other || active)
    : toProperty(other || active, active);
}

export async function getPropertyById(id: string): Promise<Property | null> {
  return getPropertyBySlugOrId(id);
}
