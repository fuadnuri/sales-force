"use client";

import { useState, type FormEvent } from "react";
import { dictionary, type Language } from "@/i18n";
import { demoReferenceCode, propertyTitle } from "@/lib/site";
import type { Property } from "@/types";

type PreferredContact = "Phone Call" | "WhatsApp" | "Email";
type FormErrorKey = "messageTooShort" | "detailsTooShort" | "invalidListing" | "submitError" | "submitRateLimited";

function apiPreferredContact(value: PreferredContact): "phone_call" | "whatsapp" | "email" {
  if (value === "Phone Call") return "phone_call";
  if (value === "Email") return "email";
  return "whatsapp";
}

function submissionError(response: Response): FormErrorKey {
  if (response.status === 429) return "submitRateLimited";
  if (response.status === 422) return "invalidListing";
  return "submitError";
}

function PreferredContactField({
  locale,
  value,
  onChange,
}: {
  locale: Language;
  value: PreferredContact;
  onChange: (value: PreferredContact) => void;
}) {
  const t = dictionary(locale);
  const options: { value: PreferredContact; label: string }[] = [
    { value: "Phone Call", label: t.phoneCall },
    { value: "WhatsApp", label: t.whatsapp },
    { value: "Email", label: t.emailOption },
  ];

  return (
    <fieldset className="preference-fieldset">
      <legend>{t.preferred}</legend>
      <div className="preference-toggle">
        {options.map((option) => (
          <label key={option.value}>
            <input
              type="radio"
              name="preferredContact"
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ViewingForm({
  locale,
  property,
}: {
  locale: Language;
  property: Property;
}) {
  const t = dictionary(locale);
  const [preferredContact, setPreferredContact] = useState<PreferredContact>("WhatsApp");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<FormErrorKey | "">("");
  const [submitting, setSubmitting] = useState(false);
  const title = propertyTitle(property, locale);
  const referenceNumber = demoReferenceCode(property);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const message = String(data.get("message") || "").trim();
    if (message.length > 0 && message.length < 10) {
      setError("messageTooShort");
      return;
    }

    setSubmitting(true);
    setConfirmation("");
    setError("");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "viewing",
          locale,
          subject: t.viewingInquiry,
          fullName: String(data.get("fullName") || "").trim(),
          phone: String(data.get("phone") || "").trim(),
          email: String(data.get("email") || "").trim(),
          propertyId: property.id,
          preferredContact: apiPreferredContact(preferredContact),
          message,
        }),
      });
      if (!response.ok) {
        setError(submissionError(response));
        return;
      }
      const result = await response.json() as { referenceNumber: string };
      setConfirmation(`${t.successInquiry} ${t.reference}: ${result.referenceNumber || referenceNumber}`);
    } catch (requestError) {
      console.error("Could not submit viewing inquiry.", requestError);
      setError("submitError");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="viewing-form" onSubmit={submit}>
      <p className="eyebrow">{t.makeItYours}</p>
      <h3 id="request-viewing">{t.requestAViewing}</h3>
      <p className="form-demo-note">{t.secureFormNote}</p>
      <label>{t.fullName}<input required name="fullName" autoComplete="name" minLength={2} placeholder={t.namePlaceholder} /></label>
      <label>{t.phone}<input required name="phone" type="tel" autoComplete="tel" minLength={8} maxLength={20} pattern={"\\+?[0-9](?:[0-9]|\\s|\\(|\\)|-){5,18}[0-9]"} title={t.phoneValidation} placeholder="+251 9..." /></label>
      <label>{t.email}<input name="email" type="email" autoComplete="email" required={preferredContact === "Email"} placeholder={t.emailPlaceholder} /></label>
      <PreferredContactField locale={locale} value={preferredContact} onChange={setPreferredContact} />
      <label>{t.message}<textarea name="message" rows={3} minLength={10} placeholder={t.viewingMessagePlaceholder} /></label>
      <button type="submit" className="button button-primary button-full" disabled={submitting}>{submitting ? t.submitting : t.requestViewing}<span aria-hidden="true">↗</span></button>
      <p className={`form-status${confirmation ? " is-confirmation" : ""}`} role="status" aria-live="polite">{confirmation}</p>
      <p className="form-error" role="alert">{error ? t[error] : ""}</p>
    </form>
  );
}

export function ContactForm({ locale }: { locale: Language }) {
  const t = dictionary(locale);
  const [preferredContact, setPreferredContact] = useState<PreferredContact>("WhatsApp");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<FormErrorKey | "">("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const message = String(data.get("message") || "").trim();
    if (message.length < 10) {
      setError("messageTooShort");
      return;
    }

    setSubmitting(true);
    setConfirmation("");
    setError("");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "general",
          locale,
          subject: String(data.get("subject") || "").trim(),
          fullName: String(data.get("fullName") || "").trim(),
          phone: String(data.get("phone") || "").trim(),
          email: String(data.get("email") || "").trim(),
          preferredContact: apiPreferredContact(preferredContact),
          message,
        }),
      });
      if (!response.ok) {
        setError(submissionError(response));
        return;
      }
      setConfirmation(t.successInquiry);
    } catch (requestError) {
      console.error("Could not submit customer inquiry.", requestError);
      setError("submitError");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="contact-form" onSubmit={submit}>
      <p className="eyebrow">{t.writeToUs}</p>
      <h2>{t.contactFormTitle}</h2>
      <p className="form-demo-note">{t.secureFormNote}</p>
      <div className="form-two-column">
        <label>{t.fullName}<input required name="fullName" autoComplete="name" minLength={2} placeholder={t.namePlaceholder} /></label>
        <label>{t.phone}<input required name="phone" type="tel" autoComplete="tel" minLength={8} maxLength={20} pattern={"\\+?[0-9](?:[0-9]|\\s|\\(|\\)|-){5,18}[0-9]"} title={t.phoneValidation} placeholder="+251 9..." /></label>
      </div>
      <label>{t.email}<input name="email" type="email" autoComplete="email" required={preferredContact === "Email"} placeholder={t.emailPlaceholder} /></label>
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
      <p className={`form-status${confirmation ? " is-confirmation" : ""}`} role="status" aria-live="polite">{confirmation}</p>
      <p className="form-error" role="alert">{error ? t[error] : ""}</p>
    </form>
  );
}

export function ReportForm({ locale, properties }: { locale: Language; properties: Property[] }) {
  const t = dictionary(locale);
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<FormErrorKey | "">("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const propertyId = String(data.get("reference") || "");
    const property = properties.find((item) => item.id === propertyId);
    if (!property) {
      setError("invalidListing");
      return;
    }
    const details = String(data.get("details") || "").trim();
    if (details.length < 10) {
      setError("detailsTooShort");
      return;
    }

    setSubmitting(true);
    setConfirmation("");
    setError("");
    try {
      const response = await fetch("/api/listing-reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          propertyId,
          fullName: String(data.get("fullName") || "").trim(),
          phone: String(data.get("phone") || "").trim(),
          issue: String(data.get("issue") || "").trim(),
          details,
        }),
      });
      if (!response.ok) {
        setError(submissionError(response));
        return;
      }
      const result = await response.json() as { referenceNumber: string };
      setConfirmation(`${t.successReport} ${t.reference}: ${result.referenceNumber || demoReferenceCode(property)}`);
    } catch (requestError) {
      console.error("Could not submit listing report.", requestError);
      setError("submitError");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="contact-form report-form" onSubmit={submit}>
      <p className="eyebrow">{t.yourFeedbackMatters}</p>
      <h2>{t.reportFormTitle}</h2>
      <p className="form-demo-note">{t.secureFormNote}</p>
      <label>{t.listingToReport}
        <select required name="reference" defaultValue="">
          <option value="">{t.chooseListing}</option>
          {properties.map((property) => <option value={property.id} key={property.id}>{propertyTitle(property, locale)}</option>)}
        </select>
      </label>
      <label>{t.issueType}
        <select required name="issue" defaultValue="">
          <option value="">{t.selectIssue}</option>
          <option value={t.incorrectPrice}>{t.incorrectPrice}</option>
          <option value={t.incorrectLocation}>{t.incorrectLocation}</option>
          <option value={t.inaccurateDetails}>{t.inaccurateDetails}</option>
          <option value={t.propertyUnavailable}>{t.propertyUnavailable}</option>
          <option value={t.otherIssue}>{t.otherIssue}</option>
        </select>
      </label>
      <label>{t.fullName}<input required name="fullName" autoComplete="name" minLength={2} placeholder={t.namePlaceholder} /></label>
      <label>{t.phone}<input required name="phone" type="tel" autoComplete="tel" minLength={8} maxLength={20} pattern={"\\+?[0-9](?:[0-9]|\\s|\\(|\\)|-){5,18}[0-9]"} title={t.phoneValidation} placeholder="+251 9..." /></label>
      <label>{t.moreDetails}<textarea required name="details" rows={5} minLength={10} placeholder={t.reportDetailsPlaceholder} /></label>
      <button className="button button-primary" type="submit" disabled={submitting}>{submitting ? t.submitting : t.submitReport}<span aria-hidden="true">↗</span></button>
      <p className={`form-status${confirmation ? " is-confirmation" : ""}`} role="status" aria-live="polite">{confirmation}</p>
      <p className="form-error" role="alert">{error ? t[error] : ""}</p>
    </form>
  );
}
