"use client";

import { useState, type FormEvent } from "react";

export interface EditableContentBlock {
  id: string;
  content_key: string;
  title_en: string;
  title_am: string;
  body_en: string;
  body_am: string;
  metadata: Record<string, unknown>;
}

function metadataText(block: EditableContentBlock, key: string, fallback = ""): string {
  const value = block.metadata[key];
  return typeof value === "string" ? value : fallback;
}

function metadataNumber(block: EditableContentBlock, key: string): number {
  const value = block.metadata[key];
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

const labels: Record<string, string> = {
  "page.home": "Homepage hero",
  "page.about": "About page introduction",
  "company.profile": "Salesperson and contact details",
};

export function ContentManager({ initialBlocks }: { initialBlocks: EditableContentBlock[] }) {
  const [blocks, setBlocks] = useState(initialBlocks);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [savingKey, setSavingKey] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>, block: EditableContentBlock) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    setError("");
    setNotice("");
    setSavingKey(block.content_key);
    const metadata = block.content_key === "company.profile" ? {
      titleEn: String(data.get("profileTitleEn") || "").trim(),
      titleAm: String(data.get("profileTitleAm") || "").trim(),
      foundedInEC: String(data.get("foundedInEC") || "").trim(),
      completedProjects: Number(data.get("completedProjects") || 0),
      deliveredUnits: Number(data.get("deliveredUnits") || 0),
      phone: String(data.get("phone") || "").trim(),
      whatsapp: String(data.get("whatsapp") || "").trim(),
      email: String(data.get("email") || "").trim() || null,
      officeAddress: String(data.get("officeAddress") || "").trim(),
      website: String(data.get("website") || "").trim(),
    } : {};

    try {
      const response = await fetch(`/api/admin/content/${encodeURIComponent(block.content_key)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titleEn: data.get("titleEn"),
          titleAm: data.get("titleAm"),
          bodyEn: data.get("bodyEn"),
          bodyAm: data.get("bodyAm"),
          metadata,
        }),
      });
      if (!response.ok) {
        const result = await response.json() as { error?: string };
        setError(result.error || "Website content could not be saved.");
        return;
      }
      setBlocks((current) => current.map((item) => item.content_key === block.content_key ? {
        ...item,
        title_en: String(data.get("titleEn") || ""),
        title_am: String(data.get("titleAm") || ""),
        body_en: String(data.get("bodyEn") || ""),
        body_am: String(data.get("bodyAm") || ""),
        metadata: metadata as Record<string, unknown>,
      } : item));
      setNotice(`${labels[block.content_key] || block.content_key} saved. Public pages use the updated content immediately.`);
    } catch (requestError) {
      console.error("Could not save CMS block.", requestError);
      setError("Website content could not be saved.");
    } finally {
      setSavingKey("");
    }
  }

  return (
    <div className="admin-content-list">
      {blocks.map((block) => (
        <form className="admin-editor admin-content-editor" key={block.id} onSubmit={(event) => void submit(event, block)}>
          <div className="admin-editor-heading"><div><p className="eyebrow">Bilingual CMS</p><h2>{labels[block.content_key] || block.content_key}</h2></div></div>
          <div className="admin-form-grid">
            <label>English title<input name="titleEn" required maxLength={200} defaultValue={block.title_en} /></label>
            <label>Amharic title<input name="titleAm" required maxLength={200} defaultValue={block.title_am} /></label>
          </div>
          <div className="admin-form-grid">
            <label>English copy<textarea name="bodyEn" required maxLength={5000} rows={4} defaultValue={block.body_en} /></label>
            <label>Amharic copy<textarea name="bodyAm" required maxLength={5000} rows={4} defaultValue={block.body_am} /></label>
          </div>
          {block.content_key === "company.profile" && (
            <>
              <h3>Contact details and experience</h3>
              <div className="admin-form-grid">
                <label>Professional title (English)<input name="profileTitleEn" required maxLength={200} defaultValue={metadataText(block, "titleEn", "Property Sales Team")} /></label>
                <label>Professional title (Amharic)<input name="profileTitleAm" required maxLength={200} defaultValue={metadataText(block, "titleAm", "የንብረት ሽያጭ ቡድን")} /></label>
                <label>Founded<input name="foundedInEC" required maxLength={60} defaultValue={metadataText(block, "foundedInEC")} /></label>
                <label>Projects completed<input name="completedProjects" type="number" min="0" max="100000" defaultValue={metadataNumber(block, "completedProjects")} /></label>
                <label>Units delivered<input name="deliveredUnits" type="number" min="0" max="100000" defaultValue={metadataNumber(block, "deliveredUnits")} /></label>
                <label>Phone<input name="phone" type="tel" required defaultValue={metadataText(block, "phone")} /></label>
                <label>WhatsApp number (digits only)<input name="whatsapp" required pattern="[0-9]{7,20}" defaultValue={metadataText(block, "whatsapp")} /></label>
                <label>Email (optional)<input name="email" type="email" defaultValue={metadataText(block, "email")} /></label>
                <label>Office address<input name="officeAddress" required maxLength={500} defaultValue={metadataText(block, "officeAddress")} /></label>
                <label>Official website<input name="website" type="url" required defaultValue={metadataText(block, "website", "https://temerpropertieset.com/")} /></label>
              </div>
            </>
          )}
          {error && savingKey === block.content_key && <p className="admin-auth-error" role="alert">{error}</p>}
          {notice.includes(labels[block.content_key] || block.content_key) && <p className="admin-feedback" role="status">{notice}</p>}
          <button className="button button-primary" type="submit" disabled={savingKey === block.content_key}>
            {savingKey === block.content_key ? "Saving…" : "Save content"}
          </button>
        </form>
      ))}
      {error && !savingKey && <p className="admin-auth-error" role="alert">{error}</p>}
    </div>
  );
}
