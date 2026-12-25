"use client";

import { useEffect, useState } from "react";
import { siteConfig } from "@/client/config";
import { dictionary, type Language } from "@/i18n";

type ConsentChoice = "accepted" | "rejected";
const consentCookie = `${siteConfig.id}_cookie_consent`;

export function CookieConsent({ locale }: { locale: Language }) {
  const [visible, setVisible] = useState(false);
  const t = dictionary(locale);

  useEffect(() => {
    const current = document.cookie.split("; ").find((cookie) => cookie.startsWith(`${consentCookie}=`));
    if (!current) setVisible(true);
  }, []);

  function choose(choice: ConsentChoice) {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${consentCookie}=${choice}; Max-Age=31536000; Path=/; SameSite=Lax${secure}`;
    setVisible(false);
  }

  if (!visible) return null;
  return (
    <aside className="cookie-consent" aria-label={t.cookieRegion}>
      <div>
        <strong>{t.cookieTitle}</strong>
        <p>{t.cookieText}</p>
      </div>
      <div className="cookie-consent-actions">
        <button type="button" className="button button-outline" onClick={() => choose("rejected")}>{t.cookieReject}</button>
        <button type="button" className="button button-primary" onClick={() => choose("accepted")}>{t.cookieAccept}</button>
      </div>
    </aside>
  );
}
