import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "../../global.css";
import "@/styles/index.css";
import { siteConfig } from "@/client/config";
import { fontClasses } from "@/client/fonts";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getCompanyProfile } from "@/features/content/repository";
import { JsonLd } from "@/features/seo/JsonLd";
import { organizationSchema } from "@/features/seo/jsonld";
import { siteUrl } from "@/features/seo/metadata";
import { requireLanguage } from "@/features/site/locale";
import { themeCss } from "@/features/site/theme";
import { dictionary } from "@/i18n";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${siteConfig.name} | ${siteConfig.tagline}`, template: `%s | ${siteConfig.name}` },
    description: siteConfig.description,
    applicationName: siteConfig.name,
  };
}

export const viewport: Viewport = { themeColor: siteConfig.theme.primary };

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{ children: ReactNode; params: Promise<{ locale: string }> }>) {
  const locale = requireLanguage((await params).locale);
  const companyProfile = await getCompanyProfile(locale);

  return (
    <html lang={locale} className={fontClasses}>
      <body>
        <style>{themeCss}</style>
        <JsonLd data={organizationSchema(companyProfile)} />
        <a className="skip-link" href="#main-content">{dictionary(locale).skipToContent}</a>
        <SiteHeader locale={locale} phone={companyProfile.phone} />
        <main id="main-content">{children}</main>
        <SiteFooter locale={locale} companyProfile={companyProfile} />
        <CookieConsent locale={locale} />
      </body>
    </html>
  );
}
