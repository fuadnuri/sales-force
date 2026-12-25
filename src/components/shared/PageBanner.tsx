import Link from "next/link";
import type { ReactNode } from "react";
import { dictionary, type Language } from "@/i18n";
import { localizedPath } from "@/features/site/paths";

interface Breadcrumb {
  label: string;
  path?: string;
}

interface PageBannerProps {
  locale: Language;
  eyebrow: string;
  title: string;
  description?: string;
  breadcrumbs?: Breadcrumb[];
  children?: ReactNode;
}

export function PageBanner({ locale, eyebrow, title, description, breadcrumbs, children }: PageBannerProps) {
  const t = dictionary(locale);
  return (
    <section className="page-banner">
      <div className="page-banner-inner">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
        {children}
        {breadcrumbs && (
          <div className="breadcrumbs">
            {breadcrumbs.map((item, index) => (
              <span className="breadcrumb-item" key={`${item.label}-${index}`}>
                {index > 0 && <span aria-hidden="true">/</span>}
                {item.path
                  ? <Link href={localizedPath(locale, item.path)}>{item.label}</Link>
                  : <span>{item.label}</span>}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
