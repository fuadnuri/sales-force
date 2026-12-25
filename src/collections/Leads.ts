import type { CollectionConfig } from "payload";
import { siteConfig } from "../client/config.ts";

export const Leads: CollectionConfig = {
  slug: "leads",
  admin: {
    useAsTitle: "fullName",
    defaultColumns: ["fullName", "kind", "propertyTitle", "status", "createdAt"],
    group: "Customer activity",
    listSearchableFields: ["fullName", "phone", "email", "refCode"],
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
    { name: "kind", type: "select", required: true, options: [{ label: "General inquiry", value: "general" }, { label: "Viewing request", value: "viewing" }] },
    { name: "subject", type: "text", required: true },
    { name: "fullName", type: "text", required: true },
    { name: "phone", type: "text", required: true },
    { name: "email", type: "email" },
    { name: "preferredContact", type: "select", required: true, options: [{ label: "Call", value: "phone_call" }, { label: "WhatsApp", value: "whatsapp" }, { label: "Email", value: "email" }] },
    { name: "property", type: "relationship", relationTo: "properties" },
    { name: "propertyTitle", type: "text", required: true },
    { name: "refCode", type: "text", required: true },
    { name: "message", type: "textarea" },
    { name: "locale", type: "select", required: true, options: siteConfig.locales.map(({ code, label }) => ({ label, value: code })) },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "new_inquiry",
      options: [
        { label: "New inquiry", value: "new_inquiry" },
        { label: "Contacted", value: "contacted" },
        { label: "Qualified", value: "qualified" },
        { label: "Viewing scheduled", value: "viewing_scheduled" },
        { label: "Viewing completed", value: "viewing_completed" },
        { label: "Negotiation", value: "negotiation" },
        { label: "Won", value: "won" },
        { label: "Lost", value: "lost" },
        { label: "Closed", value: "closed" },
      ],
    },
    {
      name: "notes",
      type: "array",
      fields: [
        { name: "body", type: "textarea", required: true },
        { name: "createdAt", type: "date", required: true },
      ],
    },
    {
      name: "followUps",
      type: "array",
      fields: [
        { name: "dueAt", type: "date", required: true },
        { name: "note", type: "text" },
        { name: "status", type: "select", defaultValue: "pending", options: [{ label: "Pending", value: "pending" }, { label: "Complete", value: "complete" }, { label: "Cancelled", value: "cancelled" }] },
      ],
    },
    { name: "utmSource", type: "text" },
    { name: "utmMedium", type: "text" },
    { name: "utmCampaign", type: "text" },
  ],
};
