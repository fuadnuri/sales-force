import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { buildConfig } from "payload";
import sharp from "sharp";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { siteConfig } from "./src/client/config.ts";
import { Users } from "./src/collections/Users.ts";
import { Media } from "./src/collections/Media.ts";
import { Properties } from "./src/collections/Properties.ts";
import { Leads } from "./src/collections/Leads.ts";
import { ListingReports } from "./src/collections/ListingReports.ts";
import { SalespersonProfile } from "./src/globals/SalespersonProfile.ts";
import { SiteContent } from "./src/globals/SiteContent.ts";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const secret = process.env.PAYLOAD_SECRET || process.env.SESSION_SECRET;

// `next build` runs without secrets; a running production server must have one.
if (!secret && process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") {
  throw new Error("Set PAYLOAD_SECRET or SESSION_SECRET before starting in production.");
}

export default buildConfig({
  admin: {
    user: "users",
    importMap: { baseDir: path.resolve(dirname, "src") },
    components: {
      views: {
        dashboard: {
          Component: "/features/admin/PayloadDashboard#PayloadDashboard",
        },
      },
    },
    meta: {
      titleSuffix: ` — ${siteConfig.name}`,
    },
  },
  collections: [Users, Media, Properties, Leads, ListingReports],
  editor: lexicalEditor(),
  globals: [SalespersonProfile, SiteContent],
  localization: {
    locales: siteConfig.locales.map((locale) => locale.code),
    defaultLocale: siteConfig.locales[0].code,
    fallback: true,
  },
  secret: secret || "local-development-only-secret",
  db: postgresAdapter({
    pool: {
      host: process.env.PGHOST || "127.0.0.1",
      port: Number(process.env.PGPORT || 5432),
      database: process.env.PAYLOAD_DATABASE || `${process.env.PGDATABASE || "temer_properties"}_payload`,
      user: process.env.PGUSER || "temer_app",
      password: process.env.PGPASSWORD || "",
    },
    push: true,
  }),
  routes: {
    admin: "/admin",
    api: "/api/cms",
  },
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, "src/payload-types.ts"),
  },
});
