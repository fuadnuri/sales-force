import type { GlobalConfig } from "payload";

export const SalespersonProfile: GlobalConfig = {
  slug: "salesperson-profile",
  label: "Salesperson profile",
  admin: { group: "Site content" },
  access: {
    read: () => true,
    update: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: "name", type: "text", required: true, localized: true },
    { name: "title", type: "text", required: true, localized: true },
    { name: "biography", type: "textarea", required: true, localized: true },
    { name: "phone", type: "text", required: true },
    { name: "whatsapp", type: "text", required: true },
    { name: "email", type: "email" },
    { name: "officeAddress", type: "text", required: true, localized: true },
    { name: "website", type: "text" },
    { name: "foundedInEC", type: "text" },
    { name: "completedProjects", type: "number", min: 0 },
    { name: "deliveredUnits", type: "number", min: 0 },
    {
      name: "profilePhoto",
      type: "upload",
      relationTo: "media",
    },
  ],
};
