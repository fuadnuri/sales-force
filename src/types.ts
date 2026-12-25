export type PropertyCategory = "sale" | "rent";
export type PropertyType = "apartment" | "house" | "villa" | "commercial" | "land";
export type PropertyStatus = "available" | "negotiation" | "reserved" | "sold" | "rented" | "unavailable";

export interface Property {
  id: string;
  slug?: string;
  referenceNumber: string | null;
  title: string;
  titleAm: string;
  description: string;
  descriptionAm: string;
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
  amenitiesAm?: string[];
  images: string[];
  featured: boolean;
  verified: boolean;
  metaTitleEn?: string;
  metaTitleAm?: string;
  metaDescriptionEn?: string;
  metaDescriptionAm?: string;
  publishedAt: string | null;
  updatedAt: string | null;
  sourceUrl: string;
}

export interface CompanyProfile {
  name: string;
  nameAm?: string;
  title: string;
  titleAm?: string;
  biography: string;
  biographyAm?: string;
  foundedInEC: string;
  completedProjects: number;
  deliveredUnits: number;
  phone: string;
  whatsapp: string;
  email: string | null;
  officeAddress: string;
  website: string;
}
