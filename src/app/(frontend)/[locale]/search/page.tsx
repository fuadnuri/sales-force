import type { Metadata } from "next";
import { PageBanner } from "@/components/shared/PageBanner";
import { Catalog } from "@/features/catalog/Catalog";
import { filtersFromQuery } from "@/features/catalog/filters";
import { getCompanyProfile } from "@/features/content/repository";
import { listProperties } from "@/features/properties/repository";
import { pageMetadata } from "@/features/seo/metadata";
import { requireLanguage } from "@/features/site/locale";
import { dictionary } from "@/i18n";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const locale = requireLanguage((await params).locale);
  const t = dictionary(locale);
  // Filtered result pages are endless near-duplicates, so only the bare search page is indexed.
  const index = Object.keys(await searchParams).length === 0;
  return pageMetadata({ locale, path: "search", title: t.searchResults, description: t.searchResultsIntro, index });
}

export default async function SearchRoute({ params, searchParams }: Props) {
  const [{ locale: localeParam }, query] = await Promise.all([params, searchParams]);
  const locale = requireLanguage(localeParam);
  const t = dictionary(locale);
  const filters = filtersFromQuery((key) => {
    const value = query[key];
    return (Array.isArray(value) ? value[0] : value) || "";
  });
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
