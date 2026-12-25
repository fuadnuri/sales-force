import { ReportPage } from "@/components/pages/ReportPage";
import { listProperties } from "@/lib/property-repository";
import { requireLanguage } from "@/lib/server-locale";

export default async function ReportRoute({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const language = requireLanguage(locale);
  const properties = await listProperties(language);
  return <ReportPage locale={language} properties={properties} />;
}
