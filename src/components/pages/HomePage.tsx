import Link from "next/link";
import type { CSSProperties } from "react";
import { dictionary, type Language } from "@/i18n";
import { siteConfig } from "@/client/config";
import { localizedPath, phoneHref } from "@/features/site/paths";
import { AdvisorStrip } from "@/components/shared/AdvisorStrip";
import { PropertyCard } from "@/features/properties/PropertyCard";
import { SearchForm } from "@/features/catalog/SearchForm";
import type { CompanyProfile } from "@/features/content/types";
import type { PageContent } from "@/features/content/types";
import type { Property } from "@/features/properties/types";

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
  content: PageContent;
  faqs: { question: string; answer: string }[];
}) {
  const t = dictionary(locale);
  const latest = properties.slice(0, 6);
  const categories = [
    { title: t.apartments, type: "apartment", image: siteConfig.images.apartments, count: properties.filter((property) => property.type === "apartment").length },
    { title: t.commercialAndLand, type: "commercial-land", image: siteConfig.images.commercial, count: properties.filter((property) => ["commercial", "land"].includes(property.type)).length },
    { title: t.allProperties, type: "all", image: siteConfig.images.all, count: properties.length },
  ];

  return (
    <>
      <section className="hero-brand" style={{ "--hero-image": `url("${siteConfig.images.hero}")` } as CSSProperties}>
        <div>
          <h1>
            <span className="hero-kicker">{content.title}</span>
            <span className="hero-title">{t.brand}</span>
          </h1>
          <p className="hero-description">{content.body}</p>
          <div className="hero-buttons">
            {siteConfig.hotline && <a href={phoneHref(siteConfig.hotline)}>{t.hotline} - {siteConfig.hotline}</a>}
            <a href={phoneHref(companyProfile.phone)}>{companyProfile.phone}</a>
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
              <img src={category.image} alt={category.title} loading="lazy" />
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
            <p className="eyebrow">{t.faqEyebrow}</p>
            <h2>{t.faqTitle}</h2>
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
