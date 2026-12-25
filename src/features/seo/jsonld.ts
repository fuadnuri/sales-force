import { siteConfig } from "@/client/config";
import type { Language } from "@/i18n";
import type { CompanyProfile } from "@/features/content/types";
import { propertyPath } from "@/features/properties/format";
import type { Property } from "@/features/properties/types";
import { localizedPath } from "@/features/site/paths";
import { absoluteUrl, siteUrl } from "./metadata";

const organizationId = () => `${siteUrl()}/#organization`;

export const organizationSchema = (profile: CompanyProfile) => ({
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  "@id": organizationId(),
  name: profile.name,
  url: siteUrl(),
  image: absoluteUrl("/og"),
  ...(siteConfig.logo.src ? { logo: absoluteUrl(siteConfig.logo.src) } : {}),
  telephone: profile.phone,
  ...(profile.email ? { email: profile.email } : {}),
  address: {
    "@type": "PostalAddress",
    streetAddress: profile.officeAddress,
    addressLocality: siteConfig.address.locality,
    addressCountry: siteConfig.address.country,
  },
  ...(profile.website ? { sameAs: [profile.website] } : {}),
});

export const websiteSchema = (locale: Language) => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: siteConfig.name,
  url: absoluteUrl(localizedPath(locale)),
  inLanguage: locale,
  publisher: { "@id": organizationId() },
  potentialAction: {
    "@type": "SearchAction",
    target: `${absoluteUrl(localizedPath(locale, "search"))}?location={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
});

export const faqSchema = (faqs: { question: string; answer: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
});

export const breadcrumbSchema = (locale: Language, items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map(({ name, path }, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name,
    item: absoluteUrl(localizedPath(locale, path)),
  })),
});

export const itemListSchema = (locale: Language, properties: Property[]) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: properties.map((property, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: property.title,
    url: absoluteUrl(propertyPath(locale, property)),
  })),
});

const residenceTypes = { apartment: "Apartment", house: "House", villa: "House", commercial: "Place", land: "Place" } as const;

export const listingSchema = (locale: Language, property: Property) => {
  const url = absoluteUrl(propertyPath(locale, property));
  const price = property.priceETB ?? property.priceRangeETB?.min;
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: property.title,
    description: property.description,
    url,
    inLanguage: locale,
    image: property.images.map(absoluteUrl),
    ...(property.publishedAt ? { datePosted: property.publishedAt } : {}),
    ...(property.updatedAt ? { dateModified: property.updatedAt } : {}),
    provider: { "@id": organizationId() },
    mainEntity: {
      "@type": residenceTypes[property.type],
      name: property.title,
      address: {
        "@type": "PostalAddress",
        streetAddress: property.location.neighborhood,
        addressLocality: property.location.city,
        addressCountry: siteConfig.address.country,
      },
      ...(property.specs.sizeSqm === null || !["apartment", "house", "villa"].includes(property.type)
        ? {}
        : { floorSize: { "@type": "QuantitativeValue", value: property.specs.sizeSqm, unitCode: "MTK" } }),
      ...(property.specs.bedrooms && property.type !== "commercial" && property.type !== "land"
        ? { numberOfBedrooms: property.specs.bedrooms, numberOfBathroomsTotal: property.specs.bathrooms }
        : {}),
    },
    ...(price == null
      ? {}
      : {
          offers: {
            "@type": "Offer",
            price,
            priceCurrency: siteConfig.currency,
            availability: `https://schema.org/${property.status === "available" ? "InStock" : "SoldOut"}`,
            businessFunction: `http://purl.org/goodrelations/v1#${property.category === "sale" ? "Sell" : "LeaseOut"}`,
            url,
          },
        }),
  };
};
