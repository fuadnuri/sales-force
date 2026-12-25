import Link from "next/link";
import type { CSSProperties } from "react";
import { siteConfig } from "@/client/config";
import { projects } from "@/client/projects";
import { SearchForm } from "@/features/catalog/SearchForm";
import type { CompanyProfile, PageContent } from "@/features/content/types";
import { ProjectGrid } from "@/features/projects/ProjectGrid";
import { PropertyCard } from "@/features/properties/PropertyCard";
import type { Property } from "@/features/properties/types";
import { localizedPath, phoneHref } from "@/features/site/paths";
import { dictionary, type Language } from "@/i18n";

export function HomePage({
  locale,
  properties,
  companyProfile,
  content,
}: {
  locale: Language;
  properties: Property[];
  companyProfile: CompanyProfile;
  content: PageContent;
}) {
  const t = dictionary(locale);
  const video = siteConfig.social.find((item) => item.label === "YouTube");
  const reasons = [
    [t.whyLocation, t.whyLocationText],
    [t.whyAffordable, t.whyAffordableText],
    [t.whyQuality, t.whyQualityText],
    [t.whySafety, t.whySafetyText],
    [t.whyInvestment, t.whyInvestmentText],
    [t.whyAmenity, t.whyAmenityText],
  ];

  return (
    <>
      <section className="hero-brand" style={{ "--hero-image": `url("${siteConfig.images.hero}")` } as CSSProperties}>
        <div>
          <h1>
            <span className="hero-kicker">{content.title}</span>
            <span className="hero-title">{t.brand}</span>
          </h1>
          <div className="hero-buttons">
            {siteConfig.hotline && <a href={phoneHref(siteConfig.hotline)}>{t.hotline} - {siteConfig.hotline}</a>}
            <a href={phoneHref(companyProfile.phone)}>{companyProfile.phone}</a>
          </div>
        </div>
        <ul className="hero-social">
          {siteConfig.social.map(({ label, url }) => (
            <li key={label}><a href={url} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>{label.slice(0, 2)}</a></li>
          ))}
        </ul>
      </section>
      <section className="home-search-section" aria-label={t.search}>
        <SearchForm locale={locale} />
      </section>
      <section className="section home-latest-section">
        <div className="home-latest-heading">
          <h2>{t.latestProperties}</h2>
          <p>{t.latestPropertiesDescription}</p>
        </div>
        <div className="property-grid">{properties.slice(0, 6).map((property, index) => <PropertyCard key={property.id} property={property} companyProfile={companyProfile} locale={locale} index={index} />)}</div>
        <div className="home-latest-more">
          <Link className="button button-primary" href={localizedPath(locale, "sale")}>{t.viewAll}<span aria-hidden="true">↗</span></Link>
        </div>
      </section>
      {video && (
        <section className="watch-band">
          <h2>{t.watchTitle}</h2>
          <a className="button button-primary" href={video.url} target="_blank" rel="noopener noreferrer">{t.watchCta}<span aria-hidden="true">▶</span></a>
        </section>
      )}
      <section className="section">
        <h2 className="section-title">{t.ourProjects}</h2>
        <ProjectGrid locale={locale} items={projects.filter((project) => project.status !== "delivered")} />
      </section>
      <section className="section why-section">
        <h2 className="section-title">{t.whyTitle}</h2>
        <div className="why-grid">
          {reasons.map(([title, text]) => <article key={title}><h3>{title}</h3><p>{text}</p></article>)}
        </div>
      </section>
      <section className="section">
        <h2 className="section-title">{t.deliveredProjects}</h2>
        <ProjectGrid locale={locale} items={projects.filter((project) => project.status === "delivered")} />
      </section>
    </>
  );
}
