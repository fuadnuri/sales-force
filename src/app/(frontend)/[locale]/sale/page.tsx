import { Catalog } from "@/components/catalog/Catalog";
import { PageBanner } from "@/components/shared/PageBanner";
import { dictionary } from "@/i18n";
import { listProperties } from "@/lib/property-repository";
import { getCompanyProfile } from "@/lib/content-repository";
import { requireLanguage } from "@/lib/server-locale";

export default async function SalePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: localeParam } = await params;
  const locale = requireLanguage(localeParam);
  const t = dictionary(locale);
  const [properties, companyProfile] = await Promise.all([listProperties(locale), getCompanyProfile(locale)]);
  return (
    <>
      <PageBanner
        locale={locale}
        eyebrow={t.propertyCollection}
        title={t.sale}
        description={t.catalogIntro}
        breadcrumbs={[{ label: t.home, path: "" }, { label: t.sale }]}
      />
      <Catalog locale={locale} category="sale" properties={properties} companyProfile={companyProfile} />
    </>
  );
}
