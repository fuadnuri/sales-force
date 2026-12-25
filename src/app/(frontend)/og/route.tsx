import { ImageResponse } from "next/og";
import { siteConfig } from "@/client/config";

/** Default social sharing card, drawn from the client config. */
export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90, background: siteConfig.theme.primary, color: "#fff" }}>
        <div style={{ width: 120, height: 8, background: siteConfig.theme.accent, marginBottom: 40 }} />
        <div style={{ fontSize: 84 }}>{siteConfig.name}</div>
        <div style={{ fontSize: 40, color: siteConfig.theme.accent, marginTop: 20 }}>{siteConfig.tagline}</div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
