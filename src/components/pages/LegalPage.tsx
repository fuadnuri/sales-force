import Link from "next/link";
import { dictionary, type Language } from "@/i18n";
import { localizedPath } from "@/lib/site";
import { PageBanner } from "@/components/shared/PageBanner";

export function LegalPage({ locale, kind, content }: { locale: Language; kind: "privacy" | "terms"; content: string }) {
  const t = dictionary(locale);
  const isPrivacy = kind === "privacy";
  const title = isPrivacy ? t.privacy : t.terms;
  const paragraphs = content.split(/\n{2,}/).map((paragraph) => paragraph.trim()).filter(Boolean);
  return (
    <>
      <PageBanner
        locale={locale}
        eyebrow={t.importantInformation}
        title={title}
        description={t.legalIntro}
        breadcrumbs={[{ label: t.home, path: "" }, { label: title }]}
      />
      <section className="legal-page section">
        <aside><p className="eyebrow">{t.lastUpdated}</p><strong>20 {t.december} 2026</strong><p>{t.legalDemoNote}</p></aside>
        <div className="legal-content">
          {paragraphs.map((paragraph, index) => <p key={`${index}-${paragraph.slice(0, 24)}`}>{paragraph}</p>)}
          <p className="legal-contact">{t.legalQuestions} <Link href={localizedPath(locale, "contact")}>{t.contact}</Link>.</p>
        </div>
      </section>
    </>
  );
}
