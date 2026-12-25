import type { Metadata } from "next";
import { AboutPage } from "@/components/pages/AboutPage";
import { getCompanyProfile, getFaqs, getPageContent } from "@/features/content/repository";
import { JsonLd } from "@/features/seo/JsonLd";
import { faqSchema } from "@/features/seo/jsonld";
import { pageMetadata } from "@/features/seo/metadata";
import { requireLanguage } from "@/features/site/locale";
import { dictionary } from "@/i18n";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = requireLanguage((await params).locale);
  const content = await getPageContent("about", locale);
  return pageMetadata({ locale, path: "about", title: dictionary(locale).about, description: content.body });
}

export default async function AboutRoute({ params }: Props) {
  const locale = requireLanguage((await params).locale);
  const [companyProfile, content, faqs] = await Promise.all([
    getCompanyProfile(locale),
    getPageContent("about", locale),
    getFaqs(locale),
  ]);
  return (
    <>
      {faqs.length > 0 && <JsonLd data={faqSchema(faqs)} />}
      <AboutPage locale={locale} companyProfile={companyProfile} content={content} faqs={faqs} />
    </>
  );
}
