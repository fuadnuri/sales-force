import { AboutPage } from "@/components/pages/AboutPage";
import { requireLanguage } from "@/lib/server-locale";
import { getCompanyProfile, getContentBlock } from "@/lib/content-repository";

export default async function AboutRoute({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const language = requireLanguage(locale);
  const [companyProfile, content] = await Promise.all([
    getCompanyProfile(language),
    getContentBlock("page.about", language),
  ]);
  if (!content) throw new Error("About page content is missing; run `npm run db:seed`.");
  return <AboutPage locale={language} companyProfile={companyProfile} content={content} />;
}
