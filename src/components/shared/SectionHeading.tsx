import Link from "next/link";
import type { ReactNode } from "react";
import { type Language } from "@/i18n";
import { localizedPath } from "@/features/site/paths";

export function SectionHeading({
  locale,
  eyebrow,
  title,
  link,
  linkLabel,
}: {
  locale: Language;
  eyebrow: string;
  title: string;
  link?: string;
  linkLabel?: string;
}) {
  return (
    <div className="section-heading">
      <div><p className="eyebrow">{eyebrow}</p><h2>{title}</h2></div>
      {link && <Link className="text-link" href={localizedPath(locale, link)}>{linkLabel}<span aria-hidden="true">↗</span></Link>}
    </div>
  );
}
