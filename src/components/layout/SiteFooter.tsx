import Link from "next/link";
import { dictionary, type Language } from "@/i18n";
import { localizedPath } from "@/lib/site";
import type { CompanyProfile } from "@/types";

export function SiteFooter({ locale, companyProfile }: { locale: Language; companyProfile: CompanyProfile }) {
  const t = dictionary(locale);
  const phoneLink = `tel:${companyProfile.phone.replace(/[^\d+]/g, "")}`;
  const whatsappLink = `https://wa.me/${companyProfile.whatsapp}`;

  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-about">
          <Link className="brand footer-brand" href={localizedPath(locale)}>
            <span className="brand-mark" aria-hidden="true"><span>T</span>P</span>
            <span className="brand-name">{t.brand}<small>REAL ESTATE</small></span>
          </Link>
          <p>{t.footerText}</p>
          <a className="footer-contact-link" href={phoneLink}>{companyProfile.phone}</a>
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
        <span>Addis Ababa, Ethiopia <i aria-hidden="true">·</i> ETB</span>
      </div>
    </footer>
  );
}
