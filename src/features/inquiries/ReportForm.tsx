"use client";

import { dictionary, type Language } from "@/i18n";
import { referenceCode } from "@/features/properties/format";
import type { Property } from "@/features/properties/types";
import { FormStatus, NameField, PhoneField } from "./fields";
import { field, useInquirySubmit } from "./useInquirySubmit";

export function ReportForm({ locale, properties }: { locale: Language; properties: Property[] }) {
  const t = dictionary(locale);
  let reported: Property | undefined;
  const { submit, confirmation, error, submitting } = useInquirySubmit({
    endpoint: "/api/listing-reports",
    buildBody: (data) => {
      reported = properties.find((item) => item.id === field(data, "reference"));
      if (!reported) return "invalidListing";
      const details = field(data, "details");
      if (details.length < 10) return "detailsTooShort";
      return {
        locale,
        propertyId: reported.id,
        fullName: field(data, "fullName"),
        phone: field(data, "phone"),
        issue: field(data, "issue"),
        details,
      };
    },
    successMessage: (result) =>
      `${t.successReport} ${t.reference}: ${result.referenceNumber || (reported ? referenceCode(reported) : "")}`,
  });

  return (
    <form className="contact-form report-form" onSubmit={submit}>
      <p className="eyebrow">{t.yourFeedbackMatters}</p>
      <h2>{t.reportFormTitle}</h2>
      <p className="form-demo-note">{t.secureFormNote}</p>
      <label>{t.listingToReport}
        <select required name="reference" defaultValue="">
          <option value="">{t.chooseListing}</option>
          {properties.map((property) => <option value={property.id} key={property.id}>{property.title}</option>)}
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
      <NameField locale={locale} />
      <PhoneField locale={locale} />
      <label>{t.moreDetails}<textarea required name="details" rows={5} minLength={10} placeholder={t.reportDetailsPlaceholder} /></label>
      <button className="button button-primary" type="submit" disabled={submitting}>{submitting ? t.submitting : t.submitReport}<span aria-hidden="true">↗</span></button>
      <FormStatus locale={locale} confirmation={confirmation} error={error} />
    </form>
  );
}
