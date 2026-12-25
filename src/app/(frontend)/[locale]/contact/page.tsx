import type { Metadata } from "next";
import { ContactPage } from "@/components/pages/ContactPage";
import { getCompanyProfile } from "@/features/content/repository";
import { pageMetadata } from "@/features/seo/metadata";
import { requireLanguage } from "@/features/site/locale";
import { dictionary } from "@/i18n";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = requireLanguage((await params).locale);
  const t = dictionary(locale);
  return pageMetadata({ locale, path: "contact", title: t.contact, description: t.contactIntro });
}

export default async function ContactRoute({ params }: Props) {
  const locale = requireLanguage((await params).locale);
  const companyProfile = await getCompanyProfile(locale);
  return <ContactPage locale={locale} companyProfile={companyProfile} />;
}
