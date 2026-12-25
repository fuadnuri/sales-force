import Link from "next/link";
import { dictionary, type Language } from "@/i18n";
import {
  demoReferenceCode,
  localizedPath,
  propertyDescription,
  propertyPrice,
  propertyPath,
  propertyTitle,
} from "@/lib/site";
import type { CompanyProfile, Property } from "@/types";
import { PropertyCard } from "@/components/property/PropertyCard";
import { PropertyGallery } from "@/components/property/PropertyGallery";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { ViewingForm } from "@/components/forms/DemoForms";

export function PropertyDetailPage({
  locale,
  property,
  properties,
  companyProfile,
}: {
  locale: Language;
  property: Property;
  properties: Property[];
  companyProfile: CompanyProfile;
}) {
  const t = dictionary(locale);
  const related = properties.filter((item) => item.id !== property.id && item.category === property.category).slice(0, 3);
  const categoryLabel = property.category === "sale" ? t.forSale : t.forRent;
  const phoneLink = `tel:${companyProfile.phone.replace(/[^\d+]/g, "")}`;
  const whatsappLink = `https://wa.me/${companyProfile.whatsapp}`;
  const facts: [string, string][] = [
    [t.propertyType, property.type],
    [t.bedrooms, property.specs.bedrooms ? String(property.specs.bedrooms) : t.notApplicable],
    [t.bathrooms, property.specs.bathrooms ? String(property.specs.bathrooms) : t.notApplicable],
    [t.interiorSize, property.specs.sizeSqm === null ? property.sourceAreaLabel || t.notPublished : `${property.specs.sizeSqm} ${t.sizeUnit}`],
    [t.listedOn, property.publishedAt ? new Intl.DateTimeFormat(locale === "am" ? "am-ET" : "en-ET", { dateStyle: "long" }).format(new Date(property.publishedAt)) : t.notPublished],
    [t.updatedOn, property.updatedAt ? new Intl.DateTimeFormat(locale === "am" ? "am-ET" : "en-ET", { dateStyle: "long" }).format(new Date(property.updatedAt)) : t.notPublished],
  ];

  return (
    <section className="detail-section">
      <div className="detail-breadcrumb">
        <Link href={localizedPath(locale)}>{t.home}</Link><span>/</span>
        <Link href={localizedPath(locale, property.category)}>{categoryLabel}</Link><span>/</span>
        <span>{property.location.neighborhood}</span>
      </div>
      <div className="detail-title-row">
        <div>
          <p className="eyebrow">{categoryLabel} <span>·</span> {property.location.neighborhood}, {property.location.city}</p>
          <h1>{propertyTitle(property, locale)}</h1>
          <p className="reference-line">{t.reference}: {property.referenceNumber || t.notPublished}{property.verified && <> <span className="verified-inline">✓ {t.verified}</span></>}</p>
        </div>
        <div className="detail-price">{propertyPrice(property, locale)}{property.category === "rent" && <small> / {t.month}</small>}</div>
      </div>
      <PropertyGallery property={property} locale={locale} />
      <p className="image-disclaimer">{t.localImagesNote} <a href={property.sourceUrl} target="_blank" rel="noopener noreferrer">{t.viewOfficialListing}</a></p>
      <div className="detail-layout">
        <div className="detail-main">
          <section className="detail-block">
            <div className="detail-block-heading"><div><p className="eyebrow">{t.atAGlance}</p><h2>{t.propertyOverview}</h2></div></div>
            <p className="detail-description">{propertyDescription(property, locale)}</p>
            <div className="specification-grid">{facts.map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
          </section>
          <section className="detail-block">
            <p className="eyebrow">{t.thoughtfulDetails}</p>
            <h2>{t.amenities}</h2>
            {property.amenities.length > 0
              ? <ul className="amenity-list">{property.amenities.map((amenity, index) => <li key={amenity}><span className="amenity-check" aria-hidden="true">{index % 2 === 0 ? "✓" : "✦"}</span>{locale === "am" ? property.amenitiesAm?.[index] || amenity : amenity}</li>)}</ul>
              : <p>{t.notPublished}</p>}
          </section>
          <section className="detail-block">
            <p className="eyebrow">{t.neighborhood}</p>
            <h2>{t.locationSummary}</h2>
            <div className="location-card">
              <div className="location-art" aria-hidden="true"><span className="map-grid" /><span className="map-road road-one" /><span className="map-road road-two" /><span className="map-pin">●</span><span className="map-label">{property.location.neighborhood}</span></div>
              <div className="location-copy"><strong>{property.location.neighborhood}</strong><span>{property.location.subCity ? `${property.location.subCity}, ` : ""}{property.location.city}</span><small>{t.locationDemoNote}</small></div>
            </div>
          </section>
        </div>
        <aside className="contact-panel">
          <p className="eyebrow">{t.yourAdvisor}</p>
          <h2>{companyProfile.name}</h2>
          <p>{t.contactPropertyCopy}</p>
          <a className="button button-primary button-full" href={phoneLink}><span aria-hidden="true">☎</span>{t.call}</a>
          <a className="button button-whatsapp button-full" href={whatsappLink} target="_blank" rel="noopener noreferrer"><span aria-hidden="true">↗</span>{t.whatsapp}</a>
          <a className="button button-outline button-full" href="#request-viewing">{t.viewing}<span aria-hidden="true">↓</span></a>
          {companyProfile.email && <div className="advisor-direct"><span>{t.alsoReachUs}</span><a href={`mailto:${companyProfile.email}`}>{companyProfile.email}</a></div>}
          <ViewingForm locale={locale} property={property} />
        </aside>
      </div>
      <section className="related-section">
        <SectionHeading locale={locale} eyebrow={t.youMayAlsoLike} title={t.related} link={property.category} linkLabel={t.viewAll} />
        <div className="property-grid">{related.map((item, index) => <PropertyCard key={item.id} property={item} companyProfile={companyProfile} locale={locale} index={index} />)}</div>
      </section>
      <nav className="detail-action-rail" aria-label={t.propertyActions}>
        <a href={phoneLink} className="rail-call"><span aria-hidden="true">☎</span>{t.callShort}</a>
        <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="rail-whatsapp"><span aria-hidden="true">↗</span>{t.whatsapp}</a>
        <a href="#request-viewing" className="rail-viewing"><span aria-hidden="true">▣</span>{t.bookViewing}</a>
      </nav>
    </section>
  );
}

