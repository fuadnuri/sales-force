"use client";

import { useState } from "react";
import { dictionary, type Language } from "@/i18n";
import { referenceCode } from "@/features/properties/format";
import type { Property } from "@/features/properties/types";
import { EmailField, FormStatus, NameField, PhoneField, PreferredContactField, type PreferredContact } from "./fields";
import { field, useInquirySubmit } from "./useInquirySubmit";

export function ViewingForm({ locale, property }: { locale: Language; property: Property }) {
  const t = dictionary(locale);
  const [preferredContact, setPreferredContact] = useState<PreferredContact>("whatsapp");
  const { submit, confirmation, error, submitting } = useInquirySubmit({
    endpoint: "/api/leads",
    buildBody: (data) => {
      const message = field(data, "message");
      if (message.length > 0 && message.length < 10) return "messageTooShort";
      return {
        kind: "viewing",
        locale,
        subject: t.viewingInquiry,
        fullName: field(data, "fullName"),
        phone: field(data, "phone"),
        email: field(data, "email"),
        propertyId: property.id,
        preferredContact,
        message,
      };
    },
    successMessage: (result) => `${t.successInquiry} ${t.reference}: ${result.referenceNumber || referenceCode(property)}`,
  });

  return (
    <form className="viewing-form" onSubmit={submit}>
      <p className="eyebrow">{t.makeItYours}</p>
      <h3 id="request-viewing">{t.requestAViewing}</h3>
      <p className="form-demo-note">{t.secureFormNote}</p>
      <NameField locale={locale} />
      <PhoneField locale={locale} />
      <EmailField locale={locale} required={preferredContact === "email"} />
      <PreferredContactField locale={locale} value={preferredContact} onChange={setPreferredContact} />
      <label>{t.message}<textarea name="message" rows={3} minLength={10} placeholder={t.viewingMessagePlaceholder} /></label>
      <button type="submit" className="button button-primary button-full" disabled={submitting}>{submitting ? t.submitting : t.requestViewing}<span aria-hidden="true">↗</span></button>
      <FormStatus locale={locale} confirmation={confirmation} error={error} />
    </form>
  );
}
