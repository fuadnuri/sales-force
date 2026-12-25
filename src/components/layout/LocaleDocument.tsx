"use client";

import { useEffect, type ReactNode } from "react";
import type { Language } from "@/i18n";

export function LocaleDocument({ locale, children }: { locale: Language; children: ReactNode }) {
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return children;
}
