export type PropertyCategory = "sale" | "rent";
export type PropertyType = "apartment" | "house" | "villa" | "commercial" | "land";
export type PropertyStatus = "available" | "negotiation" | "reserved" | "sold" | "rented" | "unavailable";

/** A listing in one language. */
export interface Property {
  id: string;
  slug?: string;
  referenceNumber: string | null;
  title: string;
  description: string;
  category: PropertyCategory;
  type: PropertyType;
  status: PropertyStatus;
  priceETB: number | null;
  pricePerSqmETB?: number;
  priceRangeETB?: { min: number; max: number };
  location: { city: string; subCity: string | null; neighborhood: string };
  specs: { sizeSqm: number | null; bedrooms: number; bathrooms: number };
  sourceAreaLabel?: string;
  amenities: string[];
  images: string[];
  featured: boolean;
  verified: boolean;
  metaTitle?: string;
  metaDescription?: string;
  publishedAt: string | null;
  updatedAt: string | null;
  sourceUrl: string;
}
