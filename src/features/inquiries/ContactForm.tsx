"use client";

import { useState } from "react";
import { dictionary, type Language } from "@/i18n";
import { EmailField, FormStatus, NameField, PhoneField, PreferredContactField, type PreferredContact } from "./fields";
import { field, useInquirySubmit } from "./useInquirySubmit";

export function ContactForm({ locale }: { locale: Language }) {
  const t = dictionary(locale);
  const [preferredContact, setPreferredContact] = useState<PreferredContact>("whatsapp");
  const { submit, confirmation, error, submitting } = useInquirySubmit({
    endpoint: "/api/leads",
    buildBody: (data) => {
      const message = field(data, "message");
      if (message.length < 10) return "messageTooShort";
      return {
        kind: "general",
        locale,
        subject: field(data, "subject"),
        fullName: field(data, "fullName"),
        phone: field(data, "phone"),
        email: field(data, "email"),
        preferredContact,
        message,
      };
    },
    successMessage: () => t.successInquiry,
  });

  return (
    <form className="contact-form" onSubmit={submit}>
      <p className="eyebrow">{t.writeToUs}</p>
      <h2>{t.contactFormTitle}</h2>
      <p className="form-demo-note">{t.secureFormNote}</p>
      <div className="form-two-column">
        <NameField locale={locale} />
        <PhoneField locale={locale} />
      </div>
      <EmailField locale={locale} required={preferredContact === "email"} />
      <label>{t.subject}
        <select name="subject" defaultValue={t.generalQuestion}>
          <option value={t.generalQuestion}>{t.generalQuestion}</option>
          <option value={t.buyAProperty}>{t.buyAProperty}</option>
          <option value={t.rentAProperty}>{t.rentAProperty}</option>
          <option value={t.listAProperty}>{t.listAProperty}</option>
        </select>
      </label>
      <PreferredContactField locale={locale} value={preferredContact} onChange={setPreferredContact} />
      <label>{t.message}<textarea required name="message" rows={5} minLength={10} placeholder={t.messagePlaceholder} /></label>
      <button className="button button-primary" type="submit" disabled={submitting}>{submitting ? t.submitting : t.sendMessage}<span aria-hidden="true">↗</span></button>
      <FormStatus locale={locale} confirmation={confirmation} error={error} />
    </form>
  );
}
