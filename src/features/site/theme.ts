import { siteConfig } from "@/client/config";

const { theme } = siteConfig;

// `html:root` outranks the defaults in styles/tokens.css whatever order the sheets load in.
export const themeCss = `html:root{--brand-primary:${theme.primary};--brand-primary-hover:${theme.primaryHover};--brand-secondary:${theme.secondary};--brand-accent:${theme.accent};--brand-accent-hover:${theme.accentHover};--brand-accent-strong:${theme.accentStrong};--brand-accent-soft:${theme.accentSoft};--brand-accent-contrast:${theme.primary};--brand-highlight:${theme.highlight};--brand-button:${theme.button};--brand-footer:${theme.footer};--font-sans:var(--font-body),"Noto Sans Ethiopic",sans-serif;--serif:var(--font-sans)}`;
