import Link from "next/link";
import { dictionary, type Language } from "@/i18n";
import { localizedPath } from "@/lib/site";
import { AdvisorStrip } from "@/components/shared/AdvisorStrip";
import { PageBanner } from "@/components/shared/PageBanner";
import type { CompanyProfile } from "@/types";

export function AboutPage({
  locale,
  companyProfile,
  content,
}: {
  locale: Language;
  companyProfile: CompanyProfile;
  content: { title_en: string; title_am: string; body_en: string; body_am: string };
}) {
  const t = dictionary(locale);
  return (
    <>
      <PageBanner
        locale={locale}
        eyebrow={t.ourStory}
        title={locale === "am" ? content.title_am : content.title_en}
        description={locale === "am" ? content.body_am : content.body_en}
        breadcrumbs={[{ label: t.home, path: "" }, { label: t.about }]}
      />
      <section className="about-story section">
        <div className="story-image"><img src="/images/exterior.svg" alt={t.ethiopianHomes} loading="lazy" /><span>{t.groundedInAddis}</span></div>
        <div className="story-copy">
          <p className="eyebrow">{t.howWeWork}</p>
          <h2>{t.storyTitle}</h2>
          <p>{t.storyText}</p>
          <p>{t.storyTextTwo}</p>
          <Link className="button button-primary" href={localizedPath(locale, "salesperson")}>{t.meetAdvisor}<span aria-hidden="true">↗</span></Link>
        </div>
      </section>
      <section className="values-section">
        <div className="values-heading"><p className="eyebrow">{t.whatMatters}</p><h2>{t.valuesTitle}</h2></div>
        <div className="values-grid">
          <article><span>01</span><h3>{t.clearAdvice}</h3><p>{t.clearAdviceText}</p></article>
          <article><span>02</span><h3>{t.localPerspective}</h3><p>{t.localPerspectiveText}</p></article>
          <article><span>03</span><h3>{t.peopleFirst}</h3><p>{t.peopleFirstText}</p></article>
        </div>
      </section>
      <AdvisorStrip locale={locale} companyProfile={companyProfile} />
      <section className="contact-cta">
        <p className="eyebrow eyebrow-light">{t.startAConversation}</p>
        <h2>{t.readyToMove}</h2>
        <Link className="button button-primary" href={localizedPath(locale, "contact")}>{t.contactUs}<span aria-hidden="true">↗</span></Link>
      </section>
    </>
  );
}
