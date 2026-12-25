import type { CollectionConfig } from "payload";

const slugify = (value: string) =>
  value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const Properties: CollectionConfig = {
  slug: "properties",
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "refCode", "category", "priceETB", "status", "featured"],
    group: "Listings",
  },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
  },
  timestamps: true,
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data && !data.slug && typeof data.title === "string") {
          data.slug = slugify(data.title);
        }
        return data;
      },
    ],
  },
  fields: [
    { name: "title", type: "text", required: true, localized: true },
    { name: "slug", type: "text", required: true, unique: true, index: true, admin: { position: "sidebar" } },
    { name: "refCode", type: "text", required: true, unique: true, index: true, admin: { position: "sidebar" } },
    { name: "priceETB", type: "number", min: 0, admin: { description: "Enter the price in Ethiopian birr (ETB)." } },
    { name: "pricePerSqmETB", type: "number", min: 0 },
    {
      name: "priceRangeETB",
      type: "group",
      fields: [
        { name: "min", type: "number", min: 0 },
        { name: "max", type: "number", min: 0 },
      ],
    },
    {
      name: "category",
      type: "select",
      required: true,
      options: [
        { label: "For sale", value: "sale" },
        { label: "For rent", value: "rent" },
      ],
    },
    {
      name: "propertyType",
      type: "select",
      required: true,
      options: [
        { label: "Apartment", value: "apartment" },
        { label: "House", value: "house" },
        { label: "Villa", value: "villa" },
        { label: "Commercial", value: "commercial" },
        { label: "Land", value: "land" },
      ],
    },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "available",
      options: [
        { label: "Available", value: "available" },
        { label: "Negotiation", value: "negotiation" },
        { label: "Reserved", value: "reserved" },
        { label: "Sold", value: "sold" },
        { label: "Rented", value: "rented" },
        { label: "Unavailable", value: "unavailable" },
      ],
    },
    { name: "featured", type: "checkbox", defaultValue: false },
    {
      name: "location",
      type: "group",
      fields: [
        { name: "city", type: "text", required: true },
        { name: "subCity", type: "text" },
        { name: "neighborhood", type: "text", required: true },
      ],
    },
    { name: "bedrooms", type: "number", min: 0, required: true, defaultValue: 0 },
    { name: "bathrooms", type: "number", min: 0, required: true, defaultValue: 0 },
    { name: "areaSqm", type: "number", min: 0 },
    { name: "sourceAreaLabel", type: "text" },
    { name: "amenities", type: "array", localized: true, fields: [{ name: "name", type: "text", required: true }] },
    { name: "description", type: "textarea", localized: true, required: true },
    {
      name: "gallery",
      type: "relationship",
      relationTo: "media",
      hasMany: true,
    },
    { name: "verified", type: "checkbox", defaultValue: false },
    { name: "publishedAt", type: "date" },
    { name: "sourceUrl", type: "text" },
    { name: "metaTitle", type: "text", localized: true },
    { name: "metaDescription", type: "textarea", localized: true },
  ],
};
