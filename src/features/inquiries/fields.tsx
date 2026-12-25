import { siteConfig } from "@/client/config";
import { dictionary, type Language } from "@/i18n";
import type { FormErrorKey } from "./useInquirySubmit";

export type PreferredContact = "phone_call" | "whatsapp" | "email";

export function NameField({ locale }: { locale: Language }) {
  const t = dictionary(locale);
  return <label>{t.fullName}<input required name="fullName" autoComplete="name" minLength={2} placeholder={t.namePlaceholder} /></label>;
}

export function PhoneField({ locale }: { locale: Language }) {
  const t = dictionary(locale);
  return (
    <label>{t.phone}<input required name="phone" type="tel" autoComplete="tel" minLength={8} maxLength={20} pattern={"\\+?[0-9](?:[0-9]|\\s|\\(|\\)|-){5,18}[0-9]"} title={t.phoneValidation} placeholder={siteConfig.phonePlaceholder} /></label>
  );
}

export function EmailField({ locale, required }: { locale: Language; required: boolean }) {
  const t = dictionary(locale);
  return <label>{t.email}<input name="email" type="email" autoComplete="email" required={required} placeholder={t.emailPlaceholder} /></label>;
}

export function PreferredContactField({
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
    { value: "phone_call", label: t.phoneCall },
    { value: "whatsapp", label: t.whatsapp },
    { value: "email", label: t.emailOption },
  ];
  return (
    <fieldset className="preference-fieldset">
      <legend>{t.preferred}</legend>
      <div className="preference-toggle">
        {options.map((option) => (
          <label key={option.value}>
            <input type="radio" name="preferredContact" value={option.value} checked={value === option.value} onChange={() => onChange(option.value)} />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function FormStatus({ locale, confirmation, error }: { locale: Language; confirmation: string; error: FormErrorKey | "" }) {
  const t = dictionary(locale);
  return (
    <>
      <p className={`form-status${confirmation ? " is-confirmation" : ""}`} role="status" aria-live="polite">{confirmation}</p>
      <p className="form-error" role="alert">{error ? t[error] : ""}</p>
    </>
  );
}
