import "server-only";

import { cache } from "react";
import type { Media as PayloadMedia, Property as PayloadProperty } from "@/payload-types";
import { siteConfig } from "@/client/config";
import { defaultLocale, type Language } from "@/i18n";
import { getPayloadClient } from "@/lib/payload";
import type { Property } from "./types";

function mediaUrl(value: number | PayloadMedia): string | null {
  return typeof value === "number" ? null : value.url || null;
}

function toProperty(record: PayloadProperty): Property {
  const gallery = (record.gallery || []).map(mediaUrl).filter((url): url is string => url !== null);
  const min = record.priceRangeETB?.min ?? null;
  const max = record.priceRangeETB?.max ?? null;

  return {
    id: String(record.id),
    slug: record.slug,
    referenceNumber: record.refCode,
    title: record.title,
    description: record.description,
    category: record.category,
    type: record.propertyType,
    status: record.status,
    priceETB: record.priceETB ?? null,
    ...(record.pricePerSqmETB == null ? {} : { pricePerSqmETB: record.pricePerSqmETB }),
    ...(min == null || max == null ? {} : { priceRangeETB: { min, max } }),
    location: {
      city: record.location.city,
      subCity: record.location.subCity || null,
      neighborhood: record.location.neighborhood,
    },
    specs: { sizeSqm: record.areaSqm ?? null, bedrooms: record.bedrooms, bathrooms: record.bathrooms },
    ...(record.sourceAreaLabel ? { sourceAreaLabel: record.sourceAreaLabel } : {}),
    amenities: (record.amenities || []).map((item) => item.name),
    images: gallery.length ? gallery : [siteConfig.images.fallback],
    featured: Boolean(record.featured),
    verified: Boolean(record.verified),
    ...(record.metaTitle ? { metaTitle: record.metaTitle } : {}),
    ...(record.metaDescription ? { metaDescription: record.metaDescription } : {}),
    publishedAt: record.publishedAt || record.createdAt || null,
    updatedAt: record.updatedAt || null,
    sourceUrl: record.sourceUrl || "",
  };
}

export const listProperties = cache(async (locale: Language = defaultLocale): Promise<Property[]> => {
  const payload = await getPayloadClient();
  const result = await payload.find({
    collection: "properties",
    locale,
    fallbackLocale: defaultLocale,
    depth: 1,
    limit: 500,
    sort: "-createdAt",
  });
  return result.docs.map(toProperty).sort((left, right) => Number(right.featured) - Number(left.featured));
});

async function findProperty(value: string, locale: Language) {
  const payload = await getPayloadClient();
  const bySlug = await payload.find({
    collection: "properties",
    where: { slug: { equals: value } },
    locale,
    fallbackLocale: defaultLocale,
    depth: 1,
    limit: 1,
  });
  if (bySlug.docs[0]) return bySlug.docs[0];
  if (!/^\d+$/.test(value)) return null;
  return payload.findByID({
    collection: "properties",
    id: Number(value),
    locale,
    fallbackLocale: defaultLocale,
    depth: 1,
    disableErrors: true,
  });
}

export const getPropertyBySlugOrId = cache(async (value: string, locale: Language = defaultLocale): Promise<Property | null> => {
  const record = await findProperty(value, locale);
  return record ? toProperty(record) : null;
});
