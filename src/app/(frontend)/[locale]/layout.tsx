import type { ReactNode } from "react";
import { LocaleDocument } from "@/components/layout/LocaleDocument";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { requireLanguage } from "@/lib/server-locale";
import { getCompanyProfile } from "@/lib/content-repository";
import { CookieConsent } from "@/components/layout/CookieConsent";

export const dynamicParams = false;
export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "am" }];
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale: localeParam } = await params;
  const locale = requireLanguage(localeParam);
  const companyProfile = await getCompanyProfile(locale);

  return (
    <LocaleDocument locale={locale}>
      <a className="skip-link" href="#main-content">{locale === "am" ? "ወደ ዋናው ይዘት ይሂዱ" : "Skip to content"}</a>
      <SiteHeader locale={locale} />
      <main id="main-content">{children}</main>
      <SiteFooter locale={locale} companyProfile={companyProfile} />
      <CookieConsent locale={locale} />
    </LocaleDocument>
  );
}
