import type { MetadataRoute } from "next";
import { siteConfig } from "@/client/config";
import { defaultLocale } from "@/i18n";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: siteConfig.shortName,
    description: siteConfig.description,
    start_url: `/${defaultLocale}`,
    display: "standalone",
    background_color: "#ffffff",
    theme_color: siteConfig.theme.primary,
    icons: [{ src: "/icon", sizes: "192x192", type: "image/png" }],
  };
}
