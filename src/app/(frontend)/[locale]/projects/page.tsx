import type { Metadata } from "next";
import { projects, projectStatuses, type ProjectStatus } from "@/client/projects";
import { PageBanner } from "@/components/shared/PageBanner";
import { ProjectGrid } from "@/features/projects/ProjectGrid";
import { pageMetadata } from "@/features/seo/metadata";
import { requireLanguage } from "@/features/site/locale";
import { dictionary, type Language } from "@/i18n";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function read({ params, searchParams }: Props) {
  const locale: Language = requireLanguage((await params).locale);
  const requested = (await searchParams).status;
  const selected: ProjectStatus | null = projectStatuses.find((item) => item === requested) ?? null;
  const t = dictionary(locale);
  const labels: Record<ProjectStatus, string> = {
    "in-progress": t.statusInProgress,
    delivered: t.statusDelivered,
    upcoming: t.statusUpcoming,
  };
  const title = selected ? `${t.ourProjects}: ${labels[selected]}` : t.ourProjects;
  const items = selected ? projects.filter((project) => project.status === selected) : projects;
  return { locale, t, selected, title, items };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, t, selected, title, items } = await read(props);
  const path = selected ? `projects?status=${selected}` : "projects";
  const description = `${title}. ${items.map((project) => project.name).join(", ") || t.nothingYet}`;
  return pageMetadata({ locale, path, title, description, index: items.length > 0 });
}

export default async function ProjectsRoute(props: Props) {
  const { locale, t, title, items } = await read(props);
  return (
    <>
      <PageBanner locale={locale} eyebrow={t.brand} title={title} breadcrumbs={[{ label: t.home, path: "" }, { label: t.ourProjects }]} />
      <section className="section">
        <ProjectGrid locale={locale} items={items} />
      </section>
    </>
  );
}
