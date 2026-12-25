import type { MetadataRoute } from "next";
import { listProperties } from "@/features/properties/repository";
import { absoluteUrl, languageAlternates } from "@/features/seo/metadata";
import { localizedPath } from "@/features/site/paths";
import { locales } from "@/i18n";

export const dynamic = "force-dynamic";

const pages = ["", "sale", "rent", "search", "about", "salesperson", "contact", "report", "privacy", "terms"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const properties = await listProperties();
  const entries = [
    ...pages.map((path) => ({ path, lastModified: undefined as string | undefined })),
    ...properties.map((property) => ({
      path: `property/${property.slug || property.id}`,
      lastModified: property.updatedAt ?? undefined,
    })),
  ];
  return entries.flatMap(({ path, lastModified }) =>
    locales.map((locale) => ({
      url: absoluteUrl(localizedPath(locale, path)),
      ...(lastModified ? { lastModified } : {}),
      alternates: { languages: languageAlternates(path) },
    })),
  );
}
