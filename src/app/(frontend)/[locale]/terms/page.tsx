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
  return pageMetadata({ locale, path: "terms", title: t.terms, description: t.legalIntro });
}

export default async function TermsRoute({ params }: Props) {
  const locale = requireLanguage((await params).locale);
  const content = await getLegalContent(locale, "terms");
  return <LegalPage locale={locale} kind="terms" content={content} />;
}
