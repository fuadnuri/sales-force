import { dictionary, type Language } from "@/i18n";
import { phoneHref, whatsappHref } from "@/features/site/paths";
import { PageBanner } from "@/components/shared/PageBanner";
import { ContactForm } from "@/features/inquiries/ContactForm";
import type { CompanyProfile } from "@/features/content/types";

export function ContactPage({ locale, companyProfile }: { locale: Language; companyProfile: CompanyProfile }) {
  const t = dictionary(locale);
  const phoneLink = phoneHref(companyProfile.phone);
  const whatsappLink = whatsappHref(companyProfile.whatsapp);
  return (
    <>
      <PageBanner
        locale={locale}
        eyebrow={t.hereToHelp}
        title={t.contactHeadline}
        description={t.contactIntro}
        breadcrumbs={[{ label: t.home, path: "" }, { label: t.contact }]}
      />
      <section className="contact-page section">
        <div className="contact-details">
          <p className="eyebrow">{t.connectDirectly}</p>
          <h2>{t.sayHello}</h2>
          <p>{t.contactBody}</p>
          <a className="contact-detail" href={phoneLink}><span className="contact-detail-icon" aria-hidden="true">☎</span><span><small>{t.callUs}</small><strong>{companyProfile.phone}</strong></span></a>
          <a className="contact-detail" href={whatsappLink} target="_blank" rel="noopener noreferrer"><span className="contact-detail-icon" aria-hidden="true">↗</span><span><small>{t.whatsapp}</small><strong>{t.messageUs}</strong></span></a>
          {companyProfile.email && <a className="contact-detail" href={`mailto:${companyProfile.email}`}><span className="contact-detail-icon" aria-hidden="true">@</span><span><small>{t.email}</small><strong>{companyProfile.email}</strong></span></a>}
          <div className="contact-detail"><span className="contact-detail-icon" aria-hidden="true">⌖</span><span><small>{t.visitOurOffice}</small><strong>{companyProfile.officeAddress}</strong></span></div>
          <a className="contact-detail" href={companyProfile.website} target="_blank" rel="noopener noreferrer"><span className="contact-detail-icon" aria-hidden="true">↗</span><span><small>{t.officialWebsite}</small><strong>{companyProfile.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}</strong></span></a>
        </div>
        <ContactForm locale={locale} />
      </section>
    </>
  );
}
