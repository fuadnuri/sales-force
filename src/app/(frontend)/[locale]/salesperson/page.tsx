import type { Metadata } from "next";
import { SalespersonPage } from "@/components/pages/SalespersonPage";
import { getCompanyProfile } from "@/features/content/repository";
import { pageMetadata } from "@/features/seo/metadata";
import { requireLanguage } from "@/features/site/locale";
import { dictionary } from "@/i18n";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = requireLanguage((await params).locale);
  const t = dictionary(locale);
  return pageMetadata({ locale, path: "salesperson", title: t.salespersonProfile, description: t.profileIntro });
}

export default async function SalespersonRoute({ params }: Props) {
  const locale = requireLanguage((await params).locale);
  const companyProfile = await getCompanyProfile(locale);
  return <SalespersonPage locale={locale} companyProfile={companyProfile} />;
}
