import type { Metadata } from "next";
import { ReportPage } from "@/components/pages/ReportPage";
import { listProperties } from "@/features/properties/repository";
import { pageMetadata } from "@/features/seo/metadata";
import { requireLanguage } from "@/features/site/locale";
import { dictionary } from "@/i18n";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = requireLanguage((await params).locale);
  const t = dictionary(locale);
  return pageMetadata({ locale, path: "report", title: t.reportTitle, description: t.reportIntro });
}

export default async function ReportRoute({ params }: Props) {
  const locale = requireLanguage((await params).locale);
  const properties = await listProperties(locale);
  return <ReportPage locale={locale} properties={properties} />;
}
