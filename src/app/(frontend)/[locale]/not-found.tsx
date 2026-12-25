"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { defaultLocale, dictionary, isLanguage } from "@/i18n";
import { localizedPath } from "@/features/site/paths";

export default function NotFound() {
  const param = useParams().locale;
  const locale = isLanguage(param) ? param : defaultLocale;
  const t = dictionary(locale);
  return (
    <section className="page-banner">
      <div className="page-banner-inner">
        <p className="eyebrow">{t.pageNotFound}</p>
        <h1>{t.notFoundHeadline}</h1>
        <p>{t.notFoundText}</p>
        <Link className="button button-primary" href={localizedPath(locale)}>{t.backHome}</Link>
      </div>
    </section>
  );
}
