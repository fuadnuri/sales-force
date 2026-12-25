import { notFound } from "next/navigation";
import { isLanguage, type Language } from "@/i18n";

export function requireLanguage(locale: string): Language {
  if (!isLanguage(locale)) notFound();
  return locale;
}
