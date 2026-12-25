import type { Metadata } from "next";
import { AboutPage } from "@/components/pages/AboutPage";
import { getCompanyProfile, getPageContent } from "@/features/content/repository";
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
  const [companyProfile, content] = await Promise.all([getCompanyProfile(locale), getPageContent("about", locale)]);
  return <AboutPage locale={locale} companyProfile={companyProfile} content={content} />;
}
