import { siteConfig } from "@/client/config";
import { dictionary, type Language } from "@/i18n";
import { localizedPath } from "@/features/site/paths";
import type { Property, PropertyStatus } from "./types";

export function propertyPath(locale: Language, property: Property): string {
  return localizedPath(locale, `property/${property.slug || property.id}`);
}

export function formatPrice(value: number): string {
  return `${siteConfig.currency} ${new Intl.NumberFormat("en-US").format(value)}`;
}

export function propertyPrice(property: Property, locale: Language): string {
  const t = dictionary(locale);
  if (property.priceETB !== null) return formatPrice(property.priceETB);
  if (property.priceRangeETB) {
    return `${formatPrice(property.priceRangeETB.min)} – ${formatPrice(property.priceRangeETB.max)}`;
  }
  if (property.pricePerSqmETB) return `${formatPrice(property.pricePerSqmETB)} / ${t.sizeUnit}`;
  return t.contactForPrice;
}

export function propertyStatusLabel(status: PropertyStatus, locale: Language): string {
  return dictionary(locale)[status];
}

export function referenceCode(property: Property): string {
  return property.referenceNumber || `${siteConfig.referencePrefix}-${property.id.toUpperCase()}`;
}
