"use client";

import { useState } from "react";
import type { AdminReportRecord } from "@/lib/admin-repository";

const reportStatuses = ["new", "under_review", "resolved", "dismissed"] as const;

function dateLabel(value: Date): string {
  return new Intl.DateTimeFormat("en-ET", { dateStyle: "medium", timeStyle: "short" }).format(value);
}

export function ReportManager({ initialReports }: { initialReports: AdminReportRecord[] }) {
  const [reports, setReports] = useState(initialReports);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const visible = filter === "all" ? reports : reports.filter((report) => report.status === filter);

  async function setStatus(id: string, status: string) {
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/reports/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        const result = await response.json() as { error?: string };
        setError(result.error || "Report status could not be updated.");
        return;
      }
      setReports((current) => current.map((report) => report.id === id ? { ...report, status } : report));
      setNotice("Report status updated.");
    } catch (requestError) {
      console.error("Could not update listing report.", requestError);
      setError("Report status could not be updated.");
    }
  }

  return (
    <section className="admin-management">
      <div className="admin-management-toolbar">
        <label>Review status
          <select value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="all">All reports</option>
            {reportStatuses.map((status) => <option value={status} key={status}>{status.replaceAll("_", " ")}</option>)}
          </select>
        </label>
        <span>{visible.length} reports</span>
      </div>
      {notice && <p className="admin-feedback" role="status">{notice}</p>}
      {error && <p className="admin-auth-error" role="alert">{error}</p>}
      {visible.length ? (
        <div className="admin-record-list">
          {visible.map((report) => (
            <article className="admin-record" key={report.id}>
              <div className="admin-lead-heading">
                <div><p className="admin-record-kicker">{report.issue} · {report.reference_number}</p><h2>{report.property_title}</h2></div>
                <label>Status<select value={report.status} onChange={(event) => void setStatus(report.id, event.target.value)}>
                  {reportStatuses.map((status) => <option value={status} key={status}>{status.replaceAll("_", " ")}</option>)}
                </select></label>
              </div>
              <dl className="admin-lead-contact">
                <div><dt>Submitted by</dt><dd>{report.full_name}</dd></div>
                <div><dt>Phone</dt><dd><a href={`tel:${report.phone.replace(/[^\d+]/g, "")}`}>{report.phone}</a></dd></div>
                <div><dt>Received</dt><dd><time dateTime={report.created_at.toISOString()}>{dateLabel(report.created_at)}</time></dd></div>
              </dl>
              <p className="admin-record-message">{report.details}</p>
            </article>
          ))}
        </div>
      ) : <p className="admin-empty-state">No reports in this queue.</p>}
    </section>
  );
}
