import Link from "next/link";
import { dictionary, type Language } from "@/i18n";
import { localizedPath } from "@/lib/site";
import { AdvisorStrip } from "@/components/shared/AdvisorStrip";
import { PropertyCard } from "@/components/property/PropertyCard";
import { SearchForm } from "@/components/catalog/SearchForm";
import type { CompanyProfile, Property } from "@/types";

export function HomePage({
  locale,
  properties,
  companyProfile,
  content,
  faqs,
}: {
  locale: Language;
  properties: Property[];
  companyProfile: CompanyProfile;
  content: { title_en: string; title_am: string; body_en: string; body_am: string };
  faqs: { question: string; answer: string }[];
}) {
  const t = dictionary(locale);
  const latest = properties.slice(0, 6);
  const categories = [
    { title: t.apartments, type: "apartment", image: "/images/living.svg", count: properties.filter((property) => property.type === "apartment").length },
    { title: t.commercialAndLand, type: "commercial-land", image: "/images/plan.svg", count: properties.filter((property) => ["commercial", "land"].includes(property.type)).length },
    { title: t.allProperties, type: "all", image: "/images/exterior.svg", count: properties.length },
  ];
  const phoneLink = `tel:${companyProfile.phone.replace(/[^\d+]/g, "")}`;
  const whatsappLink = `https://wa.me/${companyProfile.whatsapp}`;

  return (
    <>
      <section className="hero hero-home">
        <div className="hero-backdrop" aria-hidden="true" />
        <div className="hero-inner">
          <div className="hero-property-label">
            <div className="hero-copy">
              <p className="eyebrow"><span className="eyebrow-line" />{t.heroEyebrow}</p>
              <h1>{locale === "am" ? content.title_am : content.title_en}</h1>
              <p className="hero-description">{locale === "am" ? content.body_am : content.body_en}</p>
              <Link className="hero-secondary-link" href={localizedPath(locale, "sale")}>{t.exploreProperties}<span aria-hidden="true">→</span></Link>
            </div>
            <span className="hero-property-index" aria-hidden="true">01</span>
          </div>
          <div className="hero-contact-actions" aria-label={t.propertyActions}>
            <a className="button button-call" href={phoneLink}>
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 4.5h3l2 4.7-2 1.3a14 14 0 0 0 5.5 5.5l1.3-2 4.7 2v3c0 .8-.7 1.5-1.5 1.5A14.5 14.5 0 0 1 3.5 6c0-.8.7-1.5 1.5-1.5Z" /></svg>
              {t.call}
            </a>
            <a className="button button-whatsapp" href={whatsappLink} target="_blank" rel="noopener noreferrer">
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 11.5a8 8 0 0 1-11.8 7l-4.2 1 1-4.1A8 8 0 1 1 20 11.5Z" /><path d="M9 8.5c.3-.5.6-.5.9-.5l.7 1.7-.7.8a6 6 0 0 0 2.7 2.7l.8-.7 1.7.7c0 .3 0 .6-.5.9-.4.3-1 .4-1.5.2-2.4-.8-4.2-2.6-5-5-.2-.5-.1-1.1.2-1.5Z" /></svg>
              {t.whatsapp}
            </a>
          </div>
        </div>
      </section>
      <section className="home-search-section" aria-label={t.search}>
        <SearchForm locale={locale} />
      </section>
      <section className="section home-latest-section">
        <div className="home-latest-heading">
          <h2>{t.latestProperties}</h2>
          <p>{t.latestPropertiesDescription}</p>
        </div>
        <div className="property-grid">{latest.map((property, index) => <PropertyCard key={property.id} property={property} companyProfile={companyProfile} locale={locale} index={index} variant="latest" />)}</div>
        <div className="home-latest-more">
          <Link className="button button-primary" href={localizedPath(locale, "sale")}>{t.viewAll}<span aria-hidden="true">↗</span></Link>
        </div>
      </section>
      <section className="category-section">
        <div className="category-heading"><p className="eyebrow eyebrow-light">{t.findYourFit}</p><h2>{t.exploreByCategory}</h2><p>{t.categoryDescription}</p></div>
        <div className="category-grid">
          {categories.map((category) => (
            <Link
              className="category-card"
              href={localizedPath(locale, category.type === "all" ? "sale" : `search?type=${category.type}`)}
              key={category.type}
            >
              <img src={category.image} alt="" loading="lazy" />
              <span className="category-card-shade" />
              <span className="category-card-copy">
                <span className="category-count">{String(category.count).padStart(2, "0")} {t.listings}</span>
                <strong>{category.title}</strong>
                <span className="category-arrow" aria-hidden="true">↗</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
      <section className="trust-section">
        <div className="trust-copy">
          <p className="eyebrow">{t.whyEthioHomes}</p>
          <h2>{t.trustHeadline}</h2>
          <p>{t.trustDescription}</p>
          <Link className="button button-primary" href={localizedPath(locale, "about")}>{t.ourApproach}<span aria-hidden="true">↗</span></Link>
        </div>
        <div className="trust-points">
          <article><span className="trust-number">01</span><div><h3>{t.localKnowledge}</h3><p>{t.localKnowledgeText}</p></div></article>
          <article><span className="trust-number">02</span><div><h3>{t.honestGuidance}</h3><p>{t.honestGuidanceText}</p></div></article>
          <article><span className="trust-number">03</span><div><h3>{t.personalService}</h3><p>{t.personalServiceText}</p></div></article>
        </div>
      </section>
      <AdvisorStrip locale={locale} companyProfile={companyProfile} />
      {faqs.length > 0 && (
        <section className="faq-section section">
          <div className="faq-heading">
            <p className="eyebrow">{locale === "am" ? "የቤት ግዢ መመሪያ" : "Helpful answers"}</p>
            <h2>{locale === "am" ? "ተደጋጋሚ ጥያቄዎች" : "Frequently asked questions"}</h2>
          </div>
          <div className="faq-list">
            {faqs.map((faq, index) => (
              <details className="faq-item" key={`${faq.question}-${index}`}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}
      <section className="contact-cta">
        <p className="eyebrow eyebrow-light">{t.haveAQuestion}</p>
        <h2>{t.letsFindIt}</h2>
        <p>{t.ctaText}</p>
        <Link className="button button-primary" href={localizedPath(locale, "contact")}>{t.talkToAdvisor}<span aria-hidden="true">↗</span></Link>
      </section>
    </>
  );
}
