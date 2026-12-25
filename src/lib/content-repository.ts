import "server-only";

import type { SalespersonProfile, SiteContent } from "@/payload-types";
import type { Language } from "@/i18n";
import type { CompanyProfile } from "@/types";
import { getPayloadClient } from "@/lib/payload";

export interface ContentBlock {
  id: string;
  content_key: string;
  title_en: string;
  title_am: string;
  body_en: string;
  body_am: string;
  metadata: Record<string, unknown>;
  enabled: boolean;
  updated_at: Date;
}

async function getSiteContent(locale: Language) {
  const payload = await getPayloadClient();
  return payload.findGlobal({
    slug: "site-content",
    locale,
    fallbackLocale: "en",
  });
}

export async function getContentBlock(contentKey: string, locale: Language = "en"): Promise<ContentBlock | null> {
  if (contentKey !== "page.home" && contentKey !== "page.about") return null;
  const payload = await getPayloadClient();
  const [active, other] = await Promise.all([
    payload.findGlobal({ slug: "site-content", locale, fallbackLocale: "en" }),
    payload.findGlobal({ slug: "site-content", locale: locale === "en" ? "am" : "en", fallbackLocale: "en" }),
  ]);
  const isHome = contentKey === "page.home";
  const english = locale === "en" ? active : other;
  const amharic = locale === "am" ? active : other;
  return {
    id: String(english.id),
    content_key: contentKey,
    title_en: isHome ? english.homeTitle : english.aboutTitle,
    title_am: isHome ? amharic.homeTitle : amharic.aboutTitle,
    body_en: isHome ? english.homeCopy : english.aboutCopy,
    body_am: isHome ? amharic.homeCopy : amharic.aboutCopy,
    metadata: {},
    enabled: true,
    updated_at: new Date(english.updatedAt || english.createdAt || Date.now()),
  };
}

export async function getCompanyProfile(locale: Language = "en"): Promise<CompanyProfile> {
  const payload = await getPayloadClient();
  const [active, other] = await Promise.all([
    payload.findGlobal({ slug: "salesperson-profile", locale, fallbackLocale: "en" }),
    payload.findGlobal({ slug: "salesperson-profile", locale: locale === "en" ? "am" : "en", fallbackLocale: "en" }),
  ]);
  const english = locale === "en" ? active : other;
  const amharic = locale === "am" ? active : other;
  return {
    name: english.name,
    nameAm: amharic.name,
    title: english.title,
    titleAm: amharic.title,
    biography: english.biography,
    biographyAm: amharic.biography,
    foundedInEC: english.foundedInEC || "",
    completedProjects: english.completedProjects || 0,
    deliveredUnits: english.deliveredUnits || 0,
    phone: english.phone,
    whatsapp: english.whatsapp,
    email: english.email || null,
    officeAddress: english.officeAddress,
    website: english.website || "",
  };
}

export async function getLegalContent(locale: Language, kind: "privacy" | "terms"): Promise<string> {
  const content = await getSiteContent(locale);
  return kind === "privacy" ? content.privacyPolicy : content.termsOfUse;
}

export async function getFaqs(locale: Language): Promise<SiteContent["faqs"]> {
  const content = await getSiteContent(locale);
  return content.faqs;
}
