import type { Metadata } from "next";
import { HomePage } from "@/components/pages/HomePage";
import { getCompanyProfile, getPageContent } from "@/features/content/repository";
import { listProperties } from "@/features/properties/repository";
import { JsonLd } from "@/features/seo/JsonLd";
import { websiteSchema } from "@/features/seo/jsonld";
import { pageMetadata } from "@/features/seo/metadata";
import { requireLanguage } from "@/features/site/locale";
import { siteConfig } from "@/client/config";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = requireLanguage((await params).locale);
  const content = await getPageContent("home", locale);
  return pageMetadata({ locale, title: `${content.title} | ${siteConfig.name}`, description: content.body, absoluteTitle: true });
}

export default async function HomeRoute({ params }: Props) {
  const locale = requireLanguage((await params).locale);
  const [properties, companyProfile, content] = await Promise.all([
    listProperties(locale),
    getCompanyProfile(locale),
    getPageContent("home", locale),
  ]);
  return (
    <>
      <JsonLd data={websiteSchema(locale)} />
      <HomePage locale={locale} properties={properties} companyProfile={companyProfile} content={content} />
    </>
  );
}
