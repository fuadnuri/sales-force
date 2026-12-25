import Link from "next/link";
import { dictionary, type Language } from "@/i18n";
import { phoneHref, whatsappHref } from "@/features/site/paths";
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
  const quickInquiry = whatsappHref(companyProfile.whatsapp, `${t.quickInquiryMessage}: ${property.title}`);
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
          {property.specs.bathrooms > 0 && <span><span className="fact-icon" aria-hidden="true">◉</span>{property.specs.bathrooms} {t.bathrooms.toLowerCase()}</span>}
          <span><span className="fact-icon" aria-hidden="true">↔</span>{size}</span>
        </div>
        <div className="card-actions">
          <a href={phoneHref(companyProfile.phone)}>{t.callShort}</a>
          <Link href={`${detailPath}#request-viewing`}>{t.bookTour}</Link>
          <a href={quickInquiry} target="_blank" rel="noopener noreferrer">{t.whatsapp}</a>
        </div>
      </div>
    </article>
  );
}
