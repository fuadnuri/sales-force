import { LegalPage } from "@/components/pages/LegalPage";
import { requireLanguage } from "@/lib/server-locale";
import { getLegalContent } from "@/lib/content-repository";

export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const language = requireLanguage(locale);
  const content = await getLegalContent(language, "terms");
  return <LegalPage locale={language} kind="terms" content={content} />;
}
