import path from "node:path";
import type { CollectionConfig } from "payload";

export const Media: CollectionConfig = {
  slug: "media",
  upload: {
    staticDir: process.env.PAYLOAD_UPLOAD_DIR || path.resolve("data/uploads"),
    imageSizes: [
      { name: "thumbnail", width: 400, height: 300, fit: "cover" },
      { name: "card", width: 900, height: 675, fit: "cover" },
      { name: "hero", width: 1600, height: 1200, fit: "inside" },
    ],
    adminThumbnail: "thumbnail",
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/svg+xml"],
  },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
  },
  admin: {
    useAsTitle: "alt",
    defaultColumns: ["alt", "filename", "updatedAt"],
  },
  fields: [
    { name: "alt", type: "text", required: true },
    {
      name: "sourcePath",
      type: "text",
      unique: true,
      admin: { hidden: true },
    },
  ],
};
