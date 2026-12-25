import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";
import { siteConfig } from "./src/client/config.ts";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  async redirects() {
    return [
      { source: "/", destination: `/${siteConfig.locales[0].code}`, permanent: false },
      { source: "/admin-preview", destination: "/admin", permanent: true },
    ];
  },
};

export default withPayload(nextConfig);
