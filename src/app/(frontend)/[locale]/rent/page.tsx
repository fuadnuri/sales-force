import { Catalog } from "@/components/catalog/Catalog";
import { PageBanner } from "@/components/shared/PageBanner";
import { dictionary } from "@/i18n";
import { listProperties } from "@/lib/property-repository";
import { getCompanyProfile } from "@/lib/content-repository";
import { requireLanguage } from "@/lib/server-locale";

export default async function RentPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: localeParam } = await params;
  const locale = requireLanguage(localeParam);
  const t = dictionary(locale);
  const [properties, companyProfile] = await Promise.all([listProperties(locale), getCompanyProfile(locale)]);
  return (
    <>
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
