import Link from "next/link";
import { dictionary, type Language } from "@/i18n";
import { whatsappHref } from "@/features/site/paths";
import { propertyPath, propertyPrice, propertyStatusLabel } from "@/features/properties/format";
import type { CompanyProfile } from "@/features/content/types";
import type { Property } from "@/features/properties/types";

export function PropertyCard({
  property,
  companyProfile,
  locale,
  index = 0,
  variant = "default",
}: {
  property: Property;
  companyProfile: CompanyProfile;
  locale: Language;
  index?: number;
  variant?: "default" | "latest";
}) {
  const t = dictionary(locale);
  const detailPath = propertyPath(locale, property);
  const phone = whatsappHref(companyProfile.whatsapp, `${t.quickInquiryMessage}: ${property.title}`);
  const size = property.specs.sizeSqm === null
    ? property.sourceAreaLabel || t.notPublished
    : `${property.specs.sizeSqm} ${t.sizeUnit}`;

  return (
    <article className="property-card">
      <Link className="property-card-image" href={detailPath} aria-label={property.title}>
        <img src={property.images[index % property.images.length]} alt={`${property.title}, ${property.location.neighborhood}`} loading={index < 3 ? "eager" : "lazy"} />
        <span className="property-card-badges">
          {variant === "latest" ? (
            <span className="badge just-listed">{t.justListed}</span>
          ) : (
            <>
              <span className={`status-pill status-${property.status}`}>{propertyStatusLabel(property.status, locale)}</span>
              {property.featured && <span className="badge featured">{t.featured}</span>}
            </>
          )}
        </span>
        <span className="image-label">{property.category === "sale" ? t.forSale : t.forRent}</span>
      </Link>
      <div className="property-card-content">
        <p className="property-card-location">
          {property.location.neighborhood}
          {property.location.subCity && <> <span aria-hidden="true">·</span> {property.location.subCity}</>}
          {property.verified && <span className="verified-inline">✓ {t.verified}</span>}
        </p>
        <h3><Link href={detailPath}>{property.title}</Link></h3>
        <p className="property-price">
          {propertyPrice(property, locale)}
          {property.category === "rent" && <span className="rent-period"> / {t.month}</span>}
        </p>
        <div className="property-facts" aria-label={t.propertySpecs}>
          <span><span className="fact-icon" aria-hidden="true">⌂</span>{property.specs.bedrooms || t.notApplicable} {t.bedrooms.toLowerCase()}</span>
          <span><span className="fact-icon" aria-hidden="true">◉</span>{property.specs.bathrooms || t.notApplicable} {t.bathrooms.toLowerCase()}</span>
          <span><span className="fact-icon" aria-hidden="true">↔</span>{size}</span>
        </div>
        <div className="property-card-actions">
          <Link className="card-link" href={detailPath}>{t.viewDetails}<span aria-hidden="true">↗</span></Link>
          <a className="quick-inquiry" href={phone} target="_blank" rel="noopener noreferrer">{t.quickInquiry}<span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </article>
  );
}
