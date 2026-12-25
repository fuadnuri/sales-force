import { projects } from "@/client/projects";
import { PageBanner } from "@/components/shared/PageBanner";
import type { CompanyProfile, PageContent } from "@/features/content/types";
import { ProjectGrid } from "@/features/projects/ProjectGrid";
import { dictionary, type Language } from "@/i18n";

export function AboutPage({
  locale,
  companyProfile,
  content,
  faqs,
}: {
  locale: Language;
  companyProfile: CompanyProfile;
  content: PageContent;
  faqs: { question: string; answer: string }[];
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
      <section className="section why-section">
        <h2 className="section-title">{t.whoWeAre}</h2>
        <div className="why-grid">
          <article><h3>{t.missionTitle}</h3><p>{t.missionText}</p></article>
          <article><h3>{t.valuesHeading}</h3><p>{t.valuesText}</p></article>
          <article><h3>{t.visionTitle}</h3><p>{t.visionText}</p></article>
        </div>
        <div className="profile-stats">
          <div><strong>{companyProfile.foundedInEC}</strong><span>{t.founded}</span></div>
          <div><strong>{companyProfile.completedProjects}<sup>+</sup></strong><span>{t.projectsCompleted}</span></div>
          <div><strong>{companyProfile.deliveredUnits}<sup>+</sup></strong><span>{t.apartmentsDelivered}</span></div>
        </div>
      </section>
      {faqs.length > 0 && (
        <section className="faq-section section">
          <div className="faq-heading">
            <p className="eyebrow">{t.faqEyebrow}</p>
            <h2>{t.faqTitle}</h2>
          </div>
          <div className="faq-list">
            {faqs.map((faq) => (
              <details className="faq-item" key={faq.question}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}
      <section className="section">
        <h2 className="section-title">{t.deliveredProjects}</h2>
        <ProjectGrid locale={locale} items={projects.filter((project) => project.status === "delivered")} />
      </section>
    </>
  );
}
