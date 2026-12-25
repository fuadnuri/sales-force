import type { CollectionConfig } from "payload";

export const ListingReports: CollectionConfig = {
  slug: "listing-reports",
  admin: {
    useAsTitle: "propertyTitle",
    defaultColumns: ["propertyTitle", "refCode", "issue", "status", "createdAt"],
    group: "Customer activity",
  },
  access: {
    create: () => true,
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  timestamps: true,
  fields: [
    { name: "legacyId", type: "text", unique: true, admin: { hidden: true } },
    { name: "property", type: "relationship", relationTo: "properties" },
    { name: "propertyTitle", type: "text", required: true },
    { name: "refCode", type: "text", required: true },
    { name: "fullName", type: "text", required: true },
    { name: "phone", type: "text", required: true },
    { name: "issue", type: "text", required: true },
    { name: "details", type: "textarea", required: true },
    { name: "locale", type: "select", options: [{ label: "English", value: "en" }, { label: "አማርኛ", value: "am" }] },
    { name: "status", type: "select", required: true, defaultValue: "new", options: [{ label: "New", value: "new" }, { label: "Under review", value: "under_review" }, { label: "Resolved", value: "resolved" }, { label: "Dismissed", value: "dismissed" }] },
  ],
};
