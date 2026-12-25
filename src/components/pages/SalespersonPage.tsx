import Link from "next/link";
import { dictionary, type Language } from "@/i18n";
import { localizedPath } from "@/lib/site";
import { PageBanner } from "@/components/shared/PageBanner";
import type { CompanyProfile } from "@/types";

export function SalespersonPage({ locale, companyProfile }: { locale: Language; companyProfile: CompanyProfile }) {
  const t = dictionary(locale);
  const initials = companyProfile.name.split(" ").map((part) => part[0]).join("");
  const phoneLink = `tel:${companyProfile.phone.replace(/[^\d+]/g, "")}`;
  const whatsappLink = `https://wa.me/${companyProfile.whatsapp}`;
  return (
    <>
      <PageBanner
        locale={locale}
        eyebrow={t.peopleBehindTheProperties}
        title={t.salespersonProfile}
        description={t.profileIntro}
        breadcrumbs={[{ label: t.home, path: "" }, { label: t.about, path: "about" }, { label: t.salespersonProfile }]}
      />
      <section className="profile-page section">
        <div className="profile-page-photo"><span>{initials}</span><small>{t.localPropertyExpert}</small></div>
        <div className="profile-page-copy">
          <p className="eyebrow">{locale === "am" ? companyProfile.titleAm || companyProfile.title : companyProfile.title}</p>
          <h2>{locale === "am" ? companyProfile.nameAm || companyProfile.name : companyProfile.name}</h2>
          <p className="profile-lead">{locale === "am" ? companyProfile.biographyAm || companyProfile.biography : companyProfile.biography}</p>
          <p>{t.profileDetailText}</p>
          <div className="profile-stats">
            <div><strong>{companyProfile.foundedInEC}</strong><span>{t.founded}</span></div>
            <div><strong>{companyProfile.completedProjects}<sup>+</sup></strong><span>{t.projectsCompleted}</span></div>
            <div><strong>{companyProfile.deliveredUnits}<sup>+</sup></strong><span>{t.apartmentsDelivered}</span></div>
          </div>
          <div className="profile-contact-list">
            <a href={phoneLink}><span>{t.phone}</span><strong>{companyProfile.phone}</strong></a>
            <a href={whatsappLink} target="_blank" rel="noopener noreferrer"><span>{t.whatsapp}</span><strong>{companyProfile.phone}</strong></a>
            {companyProfile.email && <a href={`mailto:${companyProfile.email}`}><span>{t.email}</span><strong>{companyProfile.email}</strong></a>}
            <div><span>{t.officeAddress}</span><strong>{companyProfile.officeAddress}</strong></div>
            <a href={companyProfile.website} target="_blank" rel="noopener noreferrer">
              <span>{t.officialWebsite}</span>
              <strong>{companyProfile.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}</strong>
            </a>
          </div>
        </div>
      </section>
      <section className="contact-cta">
        <p className="eyebrow eyebrow-light">{t.yourNextMove}</p>
        <h2>{t.talkAboutPlans}</h2>
        <Link className="button button-primary" href={localizedPath(locale, "contact")}>{t.getInTouch}<span aria-hidden="true">↗</span></Link>
      </section>
    </>
  );
}
