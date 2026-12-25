"use client";

import { useEffect, useState } from "react";
import type { Language } from "@/i18n";

type ConsentChoice = "accepted" | "rejected";
const consentCookie = "temer_cookie_consent";

export function CookieConsent({ locale }: { locale: Language }) {
  const [visible, setVisible] = useState(false);
  const amharic = locale === "am";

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
    <aside className="cookie-consent" aria-label={amharic ? "የኩኪ ምርጫ" : "Cookie preferences"}>
      <div>
        <strong>{amharic ? "የኩኪ ምርጫዎ" : "Your cookie choice"}</strong>
        <p>{amharic
          ? "የቋንቋ ምርጫዎን ለማስታወስ አስፈላጊ የመጀመሪያ ወገን ኩኪዎችን ብቻ እንጠቀማለን። የማስታወቂያ መከታተያ አይጠቀምም።"
          : "We only use necessary first-party cookies for your preferences and sign-in. No advertising or analytics trackers are used."}</p>
      </div>
      <div className="cookie-consent-actions">
        <button type="button" className="button button-outline" onClick={() => choose("rejected")}>{amharic ? "አስፈላጊ ብቻ" : "Necessary only"}</button>
        <button type="button" className="button button-primary" onClick={() => choose("accepted")}>{amharic ? "ተቀበል" : "Accept"}</button>
      </div>
    </aside>
  );
}
