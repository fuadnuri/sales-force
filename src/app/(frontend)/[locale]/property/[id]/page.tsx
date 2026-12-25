import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getCompanyProfile } from "@/features/content/repository";
import { propertyPath } from "@/features/properties/format";
import { PropertyDetailPage } from "@/features/properties/PropertyDetailPage";
import { getPropertyBySlugOrId, listProperties } from "@/features/properties/repository";
import { JsonLd } from "@/features/seo/JsonLd";
import { breadcrumbSchema, listingSchema } from "@/features/seo/jsonld";
import { pageMetadata } from "@/features/seo/metadata";
import { requireLanguage } from "@/features/site/locale";
import { dictionary } from "@/i18n";

type Props = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: localeParam, id } = await params;
  const locale = requireLanguage(localeParam);
  const property = await getPropertyBySlugOrId(id, locale);
  if (!property) notFound();
  return pageMetadata({
    locale,
    path: `property/${property.slug || property.id}`,
    title: property.metaTitle || `${property.title}, ${property.location.neighborhood}`,
    description: property.metaDescription || property.description,
    image: property.images[0],
  });
}

export default async function PropertyRoute({ params }: Props) {
  const { locale: localeParam, id } = await params;
  const locale = requireLanguage(localeParam);
  const property = await getPropertyBySlugOrId(id, locale);
  if (!property) notFound();
  if (property.slug && id !== property.slug) permanentRedirect(propertyPath(locale, property));

  const [properties, companyProfile] = await Promise.all([listProperties(locale), getCompanyProfile(locale)]);
  const t = dictionary(locale);
  return (
    <>
      <JsonLd data={listingSchema(locale, property)} />
      <JsonLd
        data={breadcrumbSchema(locale, [
          { name: t.home, path: "" },
          { name: property.category === "sale" ? t.sale : t.rent, path: property.category },
          { name: property.title, path: `property/${property.slug || property.id}` },
        ])}
      />
      <PropertyDetailPage locale={locale} property={property} properties={properties} companyProfile={companyProfile} />
    </>
  );
}
