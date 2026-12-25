import { ImageResponse } from "next/og";
import { siteConfig } from "@/client/config";

export const size = { width: 192, height: 192 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: siteConfig.theme.primary, color: siteConfig.theme.accent, fontSize: 88, borderRadius: 36 }}>
        {siteConfig.logo.initials}
      </div>
    ),
    size,
  );
}
