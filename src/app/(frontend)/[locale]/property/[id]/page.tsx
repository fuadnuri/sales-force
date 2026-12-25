import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { permanentRedirect } from "next/navigation";
import { PropertyDetailPage } from "@/components/property/PropertyDetailPage";
import { getPropertyBySlugOrId, listProperties } from "@/lib/property-repository";
import { requireLanguage } from "@/lib/server-locale";
import { localizedPath, propertyDescription, propertyTitle } from "@/lib/site";
import { getCompanyProfile } from "@/lib/content-repository";

type PropertyRouteProps = {
  params: Promise<{ locale: string; id: string }>;
};

export async function generateMetadata({ params }: PropertyRouteProps): Promise<Metadata> {
  const { locale: localeParam, id } = await params;
  const locale = requireLanguage(localeParam);
  const property = await getPropertyBySlugOrId(id, locale);
  if (!property) return {};
  const canonicalPath = localizedPath(locale, `property/${property.slug || property.id}`);
  return {
    title: locale === "am" ? property.metaTitleAm || propertyTitle(property, locale) : property.metaTitleEn || propertyTitle(property, locale),
    description: locale === "am" ? property.metaDescriptionAm || propertyDescription(property, locale) : property.metaDescriptionEn || propertyDescription(property, locale),
    alternates: { canonical: canonicalPath },
  };
}

export default async function PropertyPage({
  params,
}: PropertyRouteProps) {
  const { locale: localeParam, id } = await params;
  const locale = requireLanguage(localeParam);
  const [property, properties, companyProfile] = await Promise.all([
    getPropertyBySlugOrId(id, locale),
    listProperties(locale),
    getCompanyProfile(locale),
  ]);
  if (!property) notFound();
  if (id !== property.slug && property.slug) {
    permanentRedirect(localizedPath(requireLanguage(localeParam), `property/${property.slug}`));
  }
  return <PropertyDetailPage locale={locale} property={property} properties={properties} companyProfile={companyProfile} />;
}
