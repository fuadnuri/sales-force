import { HomePage } from "@/components/pages/HomePage";
import { listProperties } from "@/lib/property-repository";
import { requireLanguage } from "@/lib/server-locale";
import { getCompanyProfile, getContentBlock, getFaqs } from "@/lib/content-repository";

export default async function HomeRoute({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: localeParam } = await params;
  const locale = requireLanguage(localeParam);
  const [properties, companyProfile, content, faqs] = await Promise.all([
    listProperties(locale),
    getCompanyProfile(locale),
    getContentBlock("page.home", locale),
    getFaqs(locale),
  ]);
  if (!content) throw new Error("Homepage content is missing; run `npm run db:seed`.");
  return <HomePage locale={locale} properties={properties} companyProfile={companyProfile} content={content} faqs={faqs || []} />;
}
