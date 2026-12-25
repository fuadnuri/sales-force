import type { CollectionConfig } from "payload";
import { siteConfig } from "../client/config.ts";

export const ListingReports: CollectionConfig = {
  slug: "listing-reports",
  admin: {
    useAsTitle: "propertyTitle",
    defaultColumns: ["propertyTitle", "refCode", "issue", "status", "createdAt"],
    group: "Customer activity",
  },
  access: {
    // Public submissions go through /api/leads and /api/listing-reports, which validate
    // input and use the local API. The CMS REST API stays closed to anonymous writes.
    create: ({ req }) => Boolean(req.user),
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
    { name: "locale", type: "select", options: siteConfig.locales.map(({ code, label }) => ({ label, value: code })) },
    { name: "status", type: "select", required: true, defaultValue: "new", options: [{ label: "New", value: "new" }, { label: "Under review", value: "under_review" }, { label: "Resolved", value: "resolved" }, { label: "Dismissed", value: "dismissed" }] },
  ],
};
