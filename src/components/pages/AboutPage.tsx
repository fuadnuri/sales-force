import Link from "next/link";
import { dictionary, type Language } from "@/i18n";
import { siteConfig } from "@/client/config";
import { localizedPath } from "@/features/site/paths";
import { AdvisorStrip } from "@/components/shared/AdvisorStrip";
import { PageBanner } from "@/components/shared/PageBanner";
import type { CompanyProfile } from "@/features/content/types";
import type { PageContent } from "@/features/content/types";

export function AboutPage({
  locale,
  companyProfile,
  content,
}: {
  locale: Language;
  companyProfile: CompanyProfile;
  content: PageContent;
}) {
  const t = dictionary(locale);
  return (
    <>
      <PageBanner
        locale={locale}
        eyebrow={t.ourStory}
        title={content.title}
        description={content.body}
        breadcrumbs={[{ label: t.home, path: "" }, { label: t.about }]}
      />
      <section className="about-story section">
        <div className="story-image"><img src={siteConfig.images.about} alt={t.ethiopianHomes} loading="lazy" /><span>{t.groundedInAddis}</span></div>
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
