"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { siteConfig } from "@/client/config";
import { menu, type MenuItem } from "@/client/menu";
import { Brand } from "@/components/layout/Brand";
import { phoneHref, localizedPath } from "@/features/site/paths";
import { dictionary, localeInfo, locales, type Language } from "@/i18n";

export function SiteHeader({ locale, phone }: { locale: Language; phone: string }) {
  const t = dictionary(locale);
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const isHome = pathname === localizedPath(locale);
  const currentSuffix = pathname.replace(/^\/[^/]+/, "");
  const label = (item: MenuItem) => item.label[locale] ?? item.label.en;
  const close = () => {
    setMenuOpen(false);
    // Dropdowns stay open while focused, so drop focus after choosing.
    (document.activeElement as HTMLElement | null)?.blur();
  };

  const renderItems = (items: MenuItem[]) =>
    items.map((item) => (
      <li key={item.label.en}>
        {item.path !== undefined ? (
          <Link
            href={localizedPath(locale, item.path)}
            aria-current={pathname === localizedPath(locale, item.path) ? "page" : undefined}
            onClick={close}
          >
            {label(item)}
          </Link>
        ) : (
          <>
            <button type="button" aria-haspopup="true">{label(item)}<span aria-hidden="true">▾</span></button>
            <ul>{renderItems(item.children ?? [])}</ul>
          </>
        )}
      </li>
    ));

  return (
    <header className={`site-header${isHome ? " over-hero" : ""}`}>
      <div className="nav-wrap">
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
          <ul>{renderItems(menu)}</ul>
        </nav>
        <Link className="brand" href={localizedPath(locale)} aria-label={`${t.brand} — ${t.home}`} onClick={close}>
          <Brand name={t.brand} />
        </Link>
        <div className="header-contacts">
          <Link className="header-contact-link" href={localizedPath(locale, "contact")}>✉ {t.contact}</Link>
          {siteConfig.hotline && <a className="header-hotline" href={phoneHref(siteConfig.hotline)}>✆ {siteConfig.hotline}</a>}
          <a className="header-phone" href={phoneHref(phone)}>✆ {phone.replace(/\s/g, "")}</a>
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
      </div>
    </header>
  );
}
