import { SalespersonPage } from "@/components/pages/SalespersonPage";
import { requireLanguage } from "@/lib/server-locale";
import { getCompanyProfile } from "@/lib/content-repository";

export default async function SalespersonRoute({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const language = requireLanguage(locale);
  const companyProfile = await getCompanyProfile(language);
  return <SalespersonPage locale={language} companyProfile={companyProfile} />;
}
