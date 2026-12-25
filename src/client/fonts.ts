import { Poppins, Roboto } from "next/font/google";

// Downloaded at build time and served from this site. Swap the families per client.
const body = Roboto({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const display = Poppins({ subsets: ["latin"], weight: ["300", "600"], variable: "--font-display", display: "swap" });

export const fontClasses = `${body.variable} ${display.variable}`;
