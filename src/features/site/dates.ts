import { localeInfo, type Language } from "@/i18n";

export const formatDate = (value: string, locale: Language) =>
  new Intl.DateTimeFormat(localeInfo(locale).intl, { dateStyle: "long" }).format(new Date(value));
