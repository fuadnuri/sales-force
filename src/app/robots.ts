import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/features/seo/metadata";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return {
    // CMS images are served from /api/cms/media and must stay crawlable.
    rules: { userAgent: "*", allow: ["/", "/api/cms/media/"], disallow: ["/admin", "/api/"] },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
