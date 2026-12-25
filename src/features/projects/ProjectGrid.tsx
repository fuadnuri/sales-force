import Link from "next/link";
import { siteConfig } from "@/client/config";
import type { projects } from "@/client/projects";
import { dictionary, type Language } from "@/i18n";
import { localizedPath } from "@/features/site/paths";

export function ProjectGrid({ locale, items }: { locale: Language; items: typeof projects }) {
  const t = dictionary(locale);
  const images = [siteConfig.images.apartments, siteConfig.images.all, siteConfig.images.commercial];
  if (items.length === 0) return <p className="empty-note">{t.nothingYet}</p>;
  return (
    <div className="project-grid">
      {items.map((project, index) => (
        <Link
          className="project-card"
          key={project.name}
          href={localizedPath(locale, `search?location=${encodeURIComponent(project.area)}`)}
        >
          <img src={images[index % images.length]} alt={`${project.name}, ${project.area}`} loading="lazy" />
          <span className="project-card-copy">
            <strong>{project.name}</strong>
            <small>{siteConfig.address.locality}, {project.area}</small>
          </span>
        </Link>
      ))}
    </div>
  );
}
