import "server-only";

import { cache } from "react";
import type { SiteContent } from "@/payload-types";
import { defaultLocale, type Language } from "@/i18n";
import { getPayloadClient } from "@/lib/payload";
import type { CompanyProfile, PageContent } from "./types";

// `cache` lets the page and its metadata share one query per request.
const getSiteContent = cache(async (locale: Language) => {
  const payload = await getPayloadClient();
  return payload.findGlobal({ slug: "site-content", locale, fallbackLocale: defaultLocale });
});

export async function getPageContent(page: "home" | "about", locale: Language): Promise<PageContent> {
  const content = await getSiteContent(locale);
  const title = page === "home" ? content.homeTitle : content.aboutTitle;
  if (!title) throw new Error("Website content is missing; run `npm run db:seed`.");
  return { title, body: page === "home" ? content.homeCopy : content.aboutCopy };
}

export const getCompanyProfile = cache(async (locale: Language): Promise<CompanyProfile> => {
  const payload = await getPayloadClient();
  const profile = await payload.findGlobal({ slug: "salesperson-profile", locale, fallbackLocale: defaultLocale });
  return {
    name: profile.name,
    title: profile.title,
    biography: profile.biography,
    foundedInEC: profile.foundedInEC || "",
    completedProjects: profile.completedProjects || 0,
    deliveredUnits: profile.deliveredUnits || 0,
    phone: profile.phone,
    whatsapp: profile.whatsapp,
    email: profile.email || null,
    officeAddress: profile.officeAddress,
    website: profile.website || "",
  };
});

export async function getLegalContent(locale: Language, kind: "privacy" | "terms") {
  const content = await getSiteContent(locale);
  return {
    body: kind === "privacy" ? content.privacyPolicy : content.termsOfUse,
    updatedAt: content.updatedAt || null,
  };
}

export async function getFaqs(locale: Language): Promise<NonNullable<SiteContent["faqs"]>> {
  const content = await getSiteContent(locale);
  return content.faqs || [];
}
