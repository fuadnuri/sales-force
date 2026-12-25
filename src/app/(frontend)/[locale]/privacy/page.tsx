import type { Metadata } from "next";
import { LegalPage } from "@/components/pages/LegalPage";
import { getLegalContent } from "@/features/content/repository";
import { pageMetadata } from "@/features/seo/metadata";
import { requireLanguage } from "@/features/site/locale";
import { dictionary } from "@/i18n";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = requireLanguage((await params).locale);
  const t = dictionary(locale);
  return pageMetadata({ locale, path: "privacy", title: t.privacy, description: t.legalIntro });
}

export default async function PrivacyRoute({ params }: Props) {
  const locale = requireLanguage((await params).locale);
  const content = await getLegalContent(locale, "privacy");
  return <LegalPage locale={locale} kind="privacy" content={content} />;
}
