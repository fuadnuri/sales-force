"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { dictionary, localeInfo, locales, type Language } from "@/i18n";
import { Brand } from "@/components/layout/Brand";
import { localizedPath } from "@/features/site/paths";

type HeaderLink = { href: string; label: string; active: boolean };

export function SiteHeader({ locale }: { locale: Language }) {
  const t = dictionary(locale);
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const link = (path: string, label: string, also: string[] = []): HeaderLink => ({
    href: localizedPath(locale, path),
    label,
    active: [path, ...also].some((candidate) => pathname === localizedPath(locale, candidate)),
  });
  const links = [
    link("", t.home),
    link("search", t.projects),
    link("sale", t.saleLabel),
    link("rent", t.rentLabel),
    link("about", t.about, ["salesperson"]),
    link("contact", t.contact),
  ];
  const currentSuffix = pathname.replace(/^\/[^/]+/, "");

  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Link className="brand" href={localizedPath(locale)} aria-label={`${t.brand} — ${t.home}`} onClick={() => setMenuOpen(false)}>
          <Brand name={t.brand} />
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
          {links.map(({ href, label, active }) => (
            <Link
              key={href}
              className={active ? "active" : ""}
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
