import type { Metadata } from "next";
import { PageBanner } from "@/components/shared/PageBanner";
import { Catalog } from "@/features/catalog/Catalog";
import { getCompanyProfile } from "@/features/content/repository";
import { listProperties } from "@/features/properties/repository";
import { JsonLd } from "@/features/seo/JsonLd";
import { itemListSchema } from "@/features/seo/jsonld";
import { pageMetadata } from "@/features/seo/metadata";
import { requireLanguage } from "@/features/site/locale";
import { dictionary } from "@/i18n";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = requireLanguage((await params).locale);
  const t = dictionary(locale);
  return pageMetadata({ locale, path: "rent", title: t.rent, description: t.rentCatalogNote });
}

export default async function RentRoute({ params }: Props) {
  const locale = requireLanguage((await params).locale);
  const t = dictionary(locale);
  const [properties, companyProfile] = await Promise.all([listProperties(locale), getCompanyProfile(locale)]);
  return (
    <>
      <JsonLd data={itemListSchema(locale, properties.filter((property) => property.category === "rent"))} />
      <PageBanner
        locale={locale}
        eyebrow={t.propertyCollection}
        title={t.rent}
        description={t.rentCatalogNote}
        breadcrumbs={[{ label: t.home, path: "" }, { label: t.rent }]}
      />
      <Catalog locale={locale} category="rent" properties={properties} companyProfile={companyProfile} />
    </>
  );
}
