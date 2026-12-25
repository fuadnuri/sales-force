import { siteConfig } from "../client/config.ts";
import { am as clientAm } from "../client/copy/am.ts";
import { en as clientEn, type ClientCopy } from "../client/copy/en.ts";
import { am } from "./am.ts";
import type { Language } from "./config.ts";
import { en, type UiStrings } from "./en.ts";

export * from "./config.ts";

export type Dictionary = UiStrings & ClientCopy;

const fill = (strings: Record<string, string>) =>
  Object.fromEntries(
    Object.entries(strings).map(([key, value]) => [key, value.replaceAll("{currency}", siteConfig.currency)]),
  );

const base = { ...en, ...clientEn };

// Typed by Language so that adding a locale to the config fails the typecheck until its wording exists.
const dictionaries: Record<Language, Dictionary> = {
  en: fill(base) as Dictionary,
  am: fill({ ...base, ...am, ...clientAm }) as Dictionary,
};

export function dictionary(language: Language): Dictionary {
  return dictionaries[language];
}
