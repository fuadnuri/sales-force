import Link from "next/link";
import { dictionary, type Language } from "@/i18n";
import { siteConfig } from "@/client/config";
import { Brand } from "@/components/layout/Brand";
import { localizedPath, phoneHref, whatsappHref } from "@/features/site/paths";
import type { CompanyProfile } from "@/features/content/types";

export function SiteFooter({ locale, companyProfile }: { locale: Language; companyProfile: CompanyProfile }) {
  const t = dictionary(locale);
  const phoneLink = phoneHref(companyProfile.phone);
  const whatsappLink = whatsappHref(companyProfile.whatsapp);

  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-about">
          <Link className="brand footer-brand" href={localizedPath(locale)}>
            <Brand name={t.brand} />
          </Link>
          <p>{t.footerText}</p>
          <a className="footer-contact-link" href={phoneLink}>{companyProfile.phone}</a>
          {siteConfig.hotline && <a className="footer-contact-link" href={phoneHref(siteConfig.hotline)}> · {t.hotline} {siteConfig.hotline}</a>}
          <div className="footer-social">
            {siteConfig.social.map(({ label, url }) => <a key={label} className="footer-contact-link" href={url} target="_blank" rel="noopener noreferrer">{label}</a>)}
          </div>
        </div>
        <div>
          <h2>{t.explore}</h2>
          <Link href={localizedPath(locale, "sale")}>{t.sale}</Link>
          <Link href={localizedPath(locale, "rent")}>{t.rent}</Link>
          <Link href={localizedPath(locale, "about")}>{t.about}</Link>
          <Link href={localizedPath(locale, "contact")}>{t.contact}</Link>
        </div>
        <div>
          <h2>{t.contact}</h2>
          <p>{companyProfile.officeAddress}</p>
          {companyProfile.email && <a href={`mailto:${companyProfile.email}`}>{companyProfile.email}</a>}
          <a href={whatsappLink} target="_blank" rel="noopener noreferrer">{t.whatsapp}</a>
          <a href={companyProfile.website} target="_blank" rel="noopener noreferrer">{t.officialWebsite}</a>
        </div>
        <div>
          <h2>{t.information}</h2>
          <Link href={localizedPath(locale, "report")}>{t.report}</Link>
          <Link href={localizedPath(locale, "privacy")}>{t.privacy}</Link>
          <Link href={localizedPath(locale, "terms")}>{t.terms}</Link>
          <Link href={localizedPath(locale, "salesperson")}>{t.meetAdvisor}</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} {t.brand}. {t.demoDisclosure}</span>
        <span>{t.office} <i aria-hidden="true">·</i> {siteConfig.currency}</span>
      </div>
    </footer>
  );
}
