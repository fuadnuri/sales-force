import type { Metadata } from "next";
import { siteConfig } from "@/client/config";
import { defaultLocale, localeInfo, locales, type Language } from "@/i18n";
import { localizedPath } from "@/features/site/paths";

export function siteUrl(): string {
  return (process.env.APP_ORIGIN || "http://localhost:3000").replace(/\/+$/, "");
}

export const absoluteUrl = (path: string) => new URL(path, `${siteUrl()}/`).toString();

/** hreflang map for one page, including x-default. */
export function languageAlternates(path: string): Record<string, string> {
  return Object.fromEntries([
    ...locales.map((locale) => [localeInfo(locale).hreflang, absoluteUrl(localizedPath(locale, path))]),
    ["x-default", absoluteUrl(localizedPath(defaultLocale, path))],
  ]);
}

/** Search engines truncate long snippets, so cut at a word boundary. */
function summarize(text: string, limit = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= limit) return clean;
  return `${clean.slice(0, clean.lastIndexOf(" ", limit - 1))}…`;
}

export function pageMetadata({
  locale,
  path = "",
  title,
  description,
  image,
  index = true,
  absoluteTitle = false,
}: {
  locale: Language;
  path?: string;
  title: string;
  description: string;
  image?: string;
  index?: boolean;
  absoluteTitle?: boolean;
}): Metadata {
  const url = absoluteUrl(localizedPath(locale, path));
  const summary = summarize(description);
  // Social networks do not render SVG, so fall back to the generated card.
  const social = absoluteUrl(image && !image.endsWith(".svg") ? image : "/og");
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description: summary,
    alternates: { canonical: url, languages: languageAlternates(path) },
    robots: index ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      type: "website",
      url,
      title,
      description: summary,
      siteName: siteConfig.name,
      locale: localeInfo(locale).ogLocale,
      alternateLocale: locales.filter((other) => other !== locale).map((other) => localeInfo(other).ogLocale),
      images: [{ url: social }],
    },
    twitter: { card: "summary_large_image", title, description: summary, images: [social] },
  };
}
