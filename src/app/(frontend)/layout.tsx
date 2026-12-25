import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "../global.css";
import "@/styles/index.css";

export const metadata: Metadata = {
  title: "Temer Properties | Ethiopian Real Estate",
  description: "Explore residential apartments and commercial properties listed by Temer Properties in Ethiopia.",
  applicationName: "Temer Properties",
};

export const viewport: Viewport = {
  themeColor: "#0f172a",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
