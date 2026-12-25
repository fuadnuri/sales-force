import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { siteConfig } from "@/client/config";

export const size = { width: 192, height: 192 };
export const contentType = "image/png";

/** Browser icon: the client logo, or its initials when there is none. */
export default async function Icon() {
  const { logo, theme } = siteConfig;
  const source = logo.src
    ? `data:image/png;base64,${await readFile(path.join(process.cwd(), "public", logo.src), "base64")}`
    : null;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: source ? "#fff" : theme.primary, color: theme.accent, fontSize: 88, borderRadius: 36 }}>
        {source ? <img src={source} width={(logo.width / logo.height) * 176} height={176} alt="" /> : logo.initials}
      </div>
    ),
    size,
  );
}
