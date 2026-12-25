import { notFound } from "next/navigation";
import type { Language } from "@/i18n";
import { languageFromLocale } from "@/lib/site";

export function requireLanguage(locale: string): Language {
  const language = languageFromLocale(locale);
  if (!language) notFound();
  return language;
}
