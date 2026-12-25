import type { Property } from "@/features/properties/types";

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
    const availableAmenities = property.amenities.map(search);
    if (wantedAmenities.some((item) => !availableAmenities.some((amenity) => amenity.includes(item)))) return false;
    return true;
  });
}

export function filtersFromQuery(read: (key: keyof ListingFilters) => string): ListingFilters {
  const keys = Object.keys(emptyListingFilters) as (keyof ListingFilters)[];
  return Object.fromEntries(keys.map((key) => [key, read(key)])) as unknown as ListingFilters;
}
