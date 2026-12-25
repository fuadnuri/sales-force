import { siteConfig } from "../client/config.ts";

export type Language = (typeof siteConfig.locales)[number]["code"];

export const locales: readonly Language[] = siteConfig.locales.map((locale) => locale.code);
export const defaultLocale: Language = locales[0];

export function isLanguage(value: unknown): value is Language {
  return locales.includes(value as Language);
}

export function localeInfo(language: Language) {
  return siteConfig.locales.find((locale) => locale.code === language) ?? siteConfig.locales[0];
}
