import Link from "next/link";
import { dictionary, type Language } from "@/i18n";
import { localizedPath, phoneHref } from "@/features/site/paths";
import type { CompanyProfile } from "@/features/content/types";

export function AdvisorStrip({ locale, companyProfile }: { locale: Language; companyProfile: CompanyProfile }) {
  const t = dictionary(locale);
  const initials = companyProfile.name.split(" ").map((part) => part[0]).join("");
  const phoneLink = phoneHref(companyProfile.phone);
  return (
    <section className="advisor-strip">
      <div className="advisor-portrait" aria-label={companyProfile.name}><span>{initials}</span><i>{t.localPropertyExpert}</i></div>
      <div className="advisor-copy">
        <p className="eyebrow">{t.yourAdvisor}</p>
        <h2>{companyProfile.name}</h2>
        <p>{companyProfile.biography}</p>
        <div className="advisor-actions">
          <Link className="button button-primary" href={localizedPath(locale, "salesperson")}>{t.meetAdvisor}<span aria-hidden="true">↗</span></Link>
          <a className="phone-link" href={phoneLink}>{t.call}: {companyProfile.phone}</a>
        </div>
      </div>
      <div className="advisor-experience"><strong>{companyProfile.completedProjects}<sup>+</sup></strong><span>{t.projectsCompleted}</span></div>
    </section>
  );
}
