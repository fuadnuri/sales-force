import Link from "next/link";
import { AdminLogoutButton } from "@/components/admin/AdminLogoutButton";

const links = [
  ["/admin", "Inbox"],
  ["/admin/properties", "Properties"],
  ["/admin/leads", "Leads"],
  ["/admin/content", "Website content"],
  ["/admin/reports", "Listing reports"],
  ["/admin/backup", "Backup"],
] as const;

export function AdminNavigation({ active }: { active: string }) {
  return (
    <>
      <header className="admin-header">
        <Link className="admin-brand" href="/en">Temer Properties · Admin</Link>
        <AdminLogoutButton />
      </header>
      <nav className="admin-navigation" aria-label="Admin sections">
        {links.map(([href, label]) => (
          <Link href={href} key={href} aria-current={active === href ? "page" : undefined}>{label}</Link>
        ))}
      </nav>
    </>
  );
}
