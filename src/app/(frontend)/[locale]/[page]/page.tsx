import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { infoPages } from "@/client/pages";
import { PageBanner } from "@/components/shared/PageBanner";
import { pageMetadata } from "@/features/seo/metadata";
import { requireLanguage } from "@/features/site/locale";
import { dictionary } from "@/i18n";

type Props = { params: Promise<{ locale: string; page: string }> };

async function read({ params }: Props) {
  const { locale: localeParam, page } = await params;
  const locale = requireLanguage(localeParam);
  if (!Object.hasOwn(infoPages, page)) notFound();
  const { title, items } = infoPages[page];
  return { locale, page, items, title: title[locale] ?? title.en, t: dictionary(locale) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, page, items, title, t } = await read(props);
  return pageMetadata({ locale, path: page, title, description: items[0]?.text || t.nothingYet, index: items.length > 0 });
}

export default async function InfoRoute(props: Props) {
  const { locale, items, title, t } = await read(props);
  return (
    <>
      <PageBanner locale={locale} eyebrow={t.brand} title={title} breadcrumbs={[{ label: t.home, path: "" }, { label: title }]} />
      <section className="section why-section">
        {items.length === 0 ? (
          <p className="empty-note">{t.nothingYet}</p>
        ) : (
          <div className="why-grid">{items.map((item) => <article key={item.title}><h3>{item.title}</h3><p>{item.text}</p></article>)}</div>
        )}
      </section>
    </>
  );
}
