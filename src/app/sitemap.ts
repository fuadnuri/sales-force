import type { MetadataRoute } from "next";
import { infoPages } from "@/client/pages";
import { listProperties } from "@/features/properties/repository";
import { absoluteUrl, languageAlternates } from "@/features/seo/metadata";
import { localizedPath } from "@/features/site/paths";
import { locales } from "@/i18n";

export const dynamic = "force-dynamic";

const pages = ["", "sale", "rent", "search", "about", "salesperson", "contact", "report", "privacy", "terms", "projects"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const properties = await listProperties();
  const entries = [
    ...[...pages, ...Object.keys(infoPages).filter((key) => infoPages[key].items.length > 0)].map((path) => ({ path, lastModified: undefined as string | undefined })),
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
