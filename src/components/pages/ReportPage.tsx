import { dictionary, type Language } from "@/i18n";
import { PageBanner } from "@/components/shared/PageBanner";
import { ReportForm } from "@/features/inquiries/ReportForm";
import type { Property } from "@/features/properties/types";

export function ReportPage({ locale, properties }: { locale: Language; properties: Property[] }) {
  const t = dictionary(locale);
  return (
    <>
      <PageBanner
        locale={locale}
        eyebrow={t.helpUsKeepItAccurate}
        title={t.reportTitle}
        description={t.reportIntro}
        breadcrumbs={[{ label: t.home, path: "" }, { label: t.report }]}
      />
      <section className="report-page section">
        <div className="report-copy">
          <p className="eyebrow">{t.yourFeedbackMatters}</p>
          <h2>{t.seeSomethingWrong}</h2>
          <p>{t.reportBody}</p>
          <div className="report-note"><span aria-hidden="true">i</span><p>{t.reportDemoNote}</p></div>
        </div>
        <ReportForm locale={locale} properties={properties} />
      </section>
    </>
  );
}
