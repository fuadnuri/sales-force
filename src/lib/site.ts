import { dictionary, type Language } from "@/i18n";
import type { Property, PropertyStatus } from "@/types";

export function languageFromLocale(locale: string): Language | null {
  return locale === "en" || locale === "am" ? locale : null;
}

export function localizedPath(locale: Language, path = ""): string {
  const suffix = path.replace(/^\/+/, "");
  return suffix ? `/${locale}/${suffix}` : `/${locale}`;
}

export function propertyPath(locale: Language, property: Property): string {
  return localizedPath(locale, `property/${property.slug || property.id}`);
}

export function formatPrice(value: number): string {
  return `ETB ${new Intl.NumberFormat("en-US").format(value)}`;
}

export function propertyTitle(property: Property, locale: Language): string {
  return locale === "am" ? property.titleAm || property.title : property.title;
}

export function propertyDescription(property: Property, locale: Language): string {
  return locale === "am" ? property.descriptionAm || property.description : property.description;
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
  const t = dictionary(locale);
  const labels: Record<PropertyStatus, string> = {
    available: t.available,
    negotiation: t.negotiation,
    reserved: t.reserved,
    sold: t.sold,
    rented: t.rented,
    unavailable: t.unavailable,
  };
  return labels[status];
}

export function demoReferenceCode(property: Property): string {
  return property.referenceNumber || `DEMO-${property.id.replace(/^temer-/, "").toUpperCase()}`;
}

export interface ListingFilters {
  location: string;
  category: string;
  type: string;
  bedrooms: string;
  bathrooms: string;
  size: string;
  min: string;
  max: string;
  amenities: string;
}

export const emptyListingFilters: ListingFilters = {
  location: "",
  category: "",
  type: "",
  bedrooms: "",
  bathrooms: "",
  size: "",
  min: "",
  max: "",
  amenities: "",
};

export function filterProperties(properties: Property[], filters: ListingFilters): Property[] {
  const search = (value: string) => value.trim().toLocaleLowerCase();
  return properties.filter((property) => {
    const locationText = `${property.location.city} ${property.location.subCity || ""} ${property.location.neighborhood}`;
    if (filters.location && !search(locationText).includes(search(filters.location))) return false;
    if (filters.category && property.category !== filters.category) return false;
    const types = filters.type === "home"
      ? ["house", "villa"]
      : filters.type === "commercial-land"
        ? ["commercial", "land"]
        : [filters.type];
    if (filters.type && !types.includes(property.type)) return false;
    if (filters.bedrooms && property.specs.bedrooms < Number(filters.bedrooms)) return false;
    if (filters.bathrooms && property.specs.bathrooms < Number(filters.bathrooms)) return false;
    if (filters.size && (property.specs.sizeSqm === null || property.specs.sizeSqm < Number(filters.size))) return false;
    const priceLow = property.priceETB ?? property.priceRangeETB?.min ?? null;
    const priceHigh = property.priceETB ?? property.priceRangeETB?.max ?? null;
    if ((filters.min || filters.max) && priceLow === null) return false;
    if (filters.min && priceHigh !== null && priceHigh < Number(filters.min)) return false;
    if (filters.max && priceLow !== null && priceLow > Number(filters.max)) return false;
    const wantedAmenities = filters.amenities.split(",").map(search).filter(Boolean);
    const availableAmenities = [...property.amenities, ...(property.amenitiesAm || [])].map(search);
    if (wantedAmenities.some((item) => !availableAmenities.some((amenity) => amenity.includes(item)))) return false;
    return true;
  });
}
