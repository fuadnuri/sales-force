import Link from "next/link";
import type { AdminViewServerProps } from "payload";
import { siteConfig } from "@/client/config";

const collections = [
  { slug: "properties", label: "Properties", description: "Manage listings, pricing, status, galleries, and localized descriptions." },
  { slug: "media", label: "Media library", description: "Upload and reuse locally stored property images." },
  { slug: "leads", label: "Customer inquiries", description: "Review incoming questions, update pipeline status, and schedule follow-ups." },
  { slug: "listing-reports", label: "Listing reports", description: "Review reports submitted about inaccurate listings." },
];

export async function PayloadDashboard({ payload }: AdminViewServerProps) {
  const [properties, leads, reports] = await Promise.all([
    payload.find({ collection: "properties", limit: 1, depth: 0 }),
    payload.find({ collection: "leads", limit: 1, depth: 0 }),
    payload.find({ collection: "listing-reports", limit: 1, depth: 0 }),
  ]);
  const stats = [
    { label: "Property listings", value: properties.totalDocs },
    { label: "Customer inquiries", value: leads.totalDocs },
    { label: "Listing reports", value: reports.totalDocs },
  ];

  return (
    <main className="payload-dashboard">
      <header className="payload-dashboard__hero">
        <p className="payload-dashboard__eyebrow">{siteConfig.name} · Content workspace</p>
        <h1>Good to see you</h1>
        <p>Keep property information accurate, localized, and ready for customers.</p>
      </header>
      <section className="payload-dashboard__stats" aria-label="Workspace overview">
        {stats.map((stat) => (
          <article className="payload-dashboard__stat" key={stat.label}>
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
          </article>
        ))}
      </section>
      <section className="payload-dashboard__section">
        <div className="payload-dashboard__section-heading">
          <h2>Manage your workspace</h2>
          <p>Choose an area to review or update.</p>
        </div>
        <div className="payload-dashboard__links">
          {collections.map((item) => (
            <Link className="payload-dashboard__link" href={`/admin/collections/${item.slug}`} key={item.slug}>
              <span className="payload-dashboard__link-title">{item.label}<span aria-hidden="true">↗</span></span>
              <span>{item.description}</span>
            </Link>
          ))}
          <Link className="payload-dashboard__link" href="/admin/globals/salesperson-profile">
            <span className="payload-dashboard__link-title">Salesperson profile<span aria-hidden="true">↗</span></span>
            <span>Edit localized profile details and contact information.</span>
          </Link>
          <Link className="payload-dashboard__link" href="/admin/globals/site-content">
            <span className="payload-dashboard__link-title">Website content<span aria-hidden="true">↗</span></span>
            <span>Edit homepage, about, FAQ, privacy, and terms content in {siteConfig.locales.map((locale) => locale.label).join(", ")}.</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
