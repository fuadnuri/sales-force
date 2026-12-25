"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { siteConfig } from "@/client/config";
import { dictionary, localeInfo, locales, type Language } from "@/i18n";
import { localizedPath } from "@/features/site/paths";

type HeaderLink = { href: string; label: string; active: boolean; report?: boolean };

export function SiteHeader({ locale }: { locale: Language }) {
  const t = dictionary(locale);
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const isHome = pathname === localizedPath(locale);
  const homepageLinks: HeaderLink[] = [
    { href: localizedPath(locale), label: t.home, active: isHome },
    {
      href: localizedPath(locale, "search"),
      label: t.projects,
      active: pathname === localizedPath(locale, "search") || pathname === localizedPath(locale, "sale") || pathname === localizedPath(locale, "rent"),
    },
    { href: localizedPath(locale, "about"), label: t.aboutUs, active: pathname === localizedPath(locale, "about") || pathname === localizedPath(locale, "salesperson") },
    { href: localizedPath(locale, "contact"), label: t.contact, active: pathname === localizedPath(locale, "contact") },
  ];
  const allLinks: HeaderLink[] = [
    { href: localizedPath(locale), label: t.home, active: pathname === localizedPath(locale) },
    { href: localizedPath(locale, "sale"), label: t.sale, active: pathname === localizedPath(locale, "sale") },
    { href: localizedPath(locale, "rent"), label: t.rent, active: pathname === localizedPath(locale, "rent") },
    { href: localizedPath(locale, "about"), label: t.about, active: pathname === localizedPath(locale, "about") || pathname === localizedPath(locale, "salesperson") },
    { href: localizedPath(locale, "contact"), label: t.contact, active: pathname === localizedPath(locale, "contact") },
    { href: localizedPath(locale, "report"), label: t.report, active: pathname === localizedPath(locale, "report"), report: true },
  ];
  const links = isHome ? homepageLinks : allLinks;
  const currentSuffix = pathname.replace(/^\/[^/]+/, "");

  return (
    <header className={`site-header${isHome ? " site-header-home" : ""}`}>
      <div className="nav-wrap">
        <Link className="brand" href={localizedPath(locale)} aria-label={`${t.brand} — ${t.home}`} onClick={() => setMenuOpen(false)}>
          {isHome ? (
            <span className="brand-mark brand-mark-home" aria-hidden="true">
              <svg viewBox="0 0 44 52">
                <path d="M12 48V25h25v23M8 48h33M17 30h5m5 0h5M17 37h5m5 0h5M22 48V41h6v7" />
                <path d="M8 27V13m0 0C4 8 2 8 2 8c5 0 9 2 10 5m-4-3c0-5 2-7 4-9 2 4 2 8-1 11" />
              </svg>
            </span>
          ) : (
            <span className="brand-mark" aria-hidden="true">{siteConfig.logo.initials}</span>
          )}
          <span className="brand-name">{isHome ? siteConfig.shortName : t.brand}<small>{siteConfig.logo.subtitle}</small></span>
        </Link>
        <button
          className="menu-button"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mainNav"
          aria-label={menuOpen ? t.closeMenu : t.openMenu}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span /><span /><span />
        </button>
        <nav className={`main-nav${menuOpen ? " is-open" : ""}`} id="mainNav" aria-label={t.mainNavigation}>
          {links.map(({ href, label, active, report }) => (
            <Link
              key={href}
              className={`${active ? "active" : ""}${report ? " nav-report" : ""}`}
              href={href}
              aria-current={active ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </Link>
          ))}
        </nav>
        {locales.filter((other) => other !== locale).map((other) => (
          // A full page load, so the server renders <html lang> for the new language.
          <a
            key={other}
            className="language-button"
            href={localizedPath(other, currentSuffix)}
            hrefLang={localeInfo(other).hreflang}
            lang={other}
            aria-label={`${t.language}: ${localeInfo(other).label}`}
          >
            {localeInfo(other).switchLabel}
          </a>
        ))}
      </div>
    </header>
  );
}
