"use client";

import { useState } from "react";

export function BackupDownloads() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  async function download(format: "json" | "csv") {
    setBusy(format);
    setError("");
    try {
      const response = await fetch(`/api/admin/backup?format=${format}`, { cache: "no-store" });
      if (!response.ok) {
        const result = await response.json() as { error?: string };
        setError(result.error || "Backup could not be downloaded.");
        return;
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `temer-backup-${new Date().toISOString().slice(0, 10)}.${format}`;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (requestError) {
      console.error("Could not download database export.", requestError);
      setError("Backup could not be downloaded.");
    } finally {
      setBusy("");
    }
  }

  return (
    <section className="admin-backup-card">
      <h2>Export application data</h2>
      <p>Download properties, images, leads, notes, follow-ups, reports, analytics events, content blocks, notifications, and safe admin account details. Password hashes and active sessions are excluded.</p>
      <div className="admin-backup-actions">
        <button className="button button-primary" disabled={Boolean(busy)} onClick={() => void download("json")}>{busy === "json" ? "Preparing…" : "Download JSON"}</button>
        <button className="button button-outline" disabled={Boolean(busy)} onClick={() => void download("csv")}>{busy === "csv" ? "Preparing…" : "Download CSV"}</button>
      </div>
      {error && <p className="admin-auth-error" role="alert">{error}</p>}
    </section>
  );
}
