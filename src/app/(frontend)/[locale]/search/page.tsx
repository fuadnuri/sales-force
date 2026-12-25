import { Catalog } from "@/components/catalog/Catalog";
import { PageBanner } from "@/components/shared/PageBanner";
import { dictionary } from "@/i18n";
import { requireLanguage } from "@/lib/server-locale";
import { listProperties } from "@/lib/property-repository";
import { getCompanyProfile } from "@/lib/content-repository";
import type { ListingFilters } from "@/lib/site";

type SearchParams = Record<string, string | string[] | undefined>;

export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const [{ locale: localeParam }, query] = await Promise.all([params, searchParams]);
  const locale = requireLanguage(localeParam);
  const t = dictionary(locale);
  const value = (key: keyof ListingFilters) => {
    const searchValue = query[key];
    return Array.isArray(searchValue) ? searchValue[0] || "" : searchValue || "";
  };
  const filters: ListingFilters = {
    location: value("location"),
    category: value("category"),
    type: value("type"),
    bedrooms: value("bedrooms"),
    bathrooms: value("bathrooms"),
    size: value("size"),
    min: value("min"),
    max: value("max"),
    amenities: value("amenities"),
  };
  const [properties, companyProfile] = await Promise.all([listProperties(locale), getCompanyProfile(locale)]);

  return (
    <>
      <PageBanner
        locale={locale}
        eyebrow={t.propertyCollection}
        title={t.searchResults}
        description={t.searchResultsIntro}
        breadcrumbs={[{ label: t.home, path: "" }, { label: t.searchResults }]}
      />
      <Catalog locale={locale} initialFilters={filters} properties={properties} companyProfile={companyProfile} />
    </>
  );
}
