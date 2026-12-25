import type { GlobalConfig } from "payload";

export const SiteContent: GlobalConfig = {
  slug: "site-content",
  label: "Website content",
  admin: { group: "Site content" },
  access: {
    read: () => true,
    update: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: "homeTitle", type: "text", required: true, localized: true },
    { name: "homeCopy", type: "textarea", required: true, localized: true },
    { name: "aboutTitle", type: "text", required: true, localized: true },
    { name: "aboutCopy", type: "textarea", required: true, localized: true },
    {
      name: "faqs",
      type: "array",
      localized: true,
      fields: [
        { name: "question", type: "text", required: true },
        { name: "answer", type: "textarea", required: true },
      ],
    },
    { name: "privacyPolicy", type: "textarea", required: true, localized: true },
    { name: "termsOfUse", type: "textarea", required: true, localized: true },
  ],
};
