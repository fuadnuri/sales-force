import { ContactPage } from "@/components/pages/ContactPage";
import { requireLanguage } from "@/lib/server-locale";
import { getCompanyProfile } from "@/lib/content-repository";

export default async function ContactRoute({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const language = requireLanguage(locale);
  const companyProfile = await getCompanyProfile(language);
  return <ContactPage locale={language} companyProfile={companyProfile} />;
}
