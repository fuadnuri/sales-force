"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Property, PropertyCategory, PropertyStatus, PropertyType } from "@/types";

const statuses: PropertyStatus[] = ["available", "negotiation", "reserved", "sold", "rented", "unavailable"];
const types: PropertyType[] = ["apartment", "house", "villa", "commercial", "land"];
const fallbackImage = "/images/exterior.svg";

function nullableNumber(value: FormDataEntryValue | null): number | null {
  const text = String(value ?? "").trim();
  return text === "" ? null : Number(text);
}

function text(value: FormDataEntryValue | null): string {
  return String(value ?? "").trim();
}

export function PropertyManager({ initialProperties }: { initialProperties: Property[] }) {
  const router = useRouter();
  const [properties, setProperties] = useState(initialProperties);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [images, setImages] = useState<string[]>(initialProperties[0]?.images ?? [fallbackImage]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const selected = properties.find((property) => property.id === selectedId);
  const formKey = selectedId || "new";

  async function refreshProperties() {
    const response = await fetch("/api/admin/properties", { cache: "no-store" });
    if (!response.ok) throw new Error("Properties could not be refreshed.");
    setProperties(await response.json() as Property[]);
  }

  function chooseProperty(property: Property) {
    setSelectedId(property.id);
    setImages(property.images.length ? property.images : [fallbackImage]);
    setNotice("");
    setError("");
  }

  function createNew() {
    setSelectedId(null);
    setImages([fallbackImage]);
    setNotice("");
    setError("");
  }

  async function uploadImages(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    for (const file of Array.from(files)) {
      const body = new FormData();
      body.set("image", file);
      try {
        const response = await fetch("/api/admin/uploads", { method: "POST", body });
        const result = await response.json() as { url?: string; error?: string };
        if (!response.ok || !result.url) {
          setError(result.error || "An image could not be uploaded.");
          continue;
        }
        setImages((current) => [...current, result.url!]);
      } catch (uploadError) {
        console.error("Could not upload property image.", uploadError);
        setError("An image could not be uploaded. Please try again.");
      }
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    setSaving(true);
    setError("");
    setNotice("");
    const data = new FormData(form);
    const body = {
      referenceNumber: text(data.get("referenceNumber")),
      title: text(data.get("title")),
      titleAm: text(data.get("titleAm")),
      description: text(data.get("description")),
      descriptionAm: text(data.get("descriptionAm")),
      category: text(data.get("category")) as PropertyCategory,
      type: text(data.get("type")) as PropertyType,
      status: text(data.get("status")) as PropertyStatus,
      priceETB: nullableNumber(data.get("priceETB")),
      pricePerSqmETB: nullableNumber(data.get("pricePerSqmETB")),
      priceRangeMinETB: nullableNumber(data.get("priceRangeMinETB")),
      priceRangeMaxETB: nullableNumber(data.get("priceRangeMaxETB")),
      city: text(data.get("city")),
      subCity: text(data.get("subCity")) || null,
      neighborhood: text(data.get("neighborhood")),
      sizeSqm: nullableNumber(data.get("sizeSqm")),
      bedrooms: Number(data.get("bedrooms") || 0),
      bathrooms: Number(data.get("bathrooms") || 0),
      sourceAreaLabel: text(data.get("sourceAreaLabel")) || null,
      amenities: text(data.get("amenities")).split(",").map((item) => item.trim()).filter(Boolean),
      amenitiesAm: text(data.get("amenitiesAm")).split(",").map((item) => item.trim()).filter(Boolean),
      images,
      featured: data.get("featured") === "on",
      verified: data.get("verified") === "on",
      publishedAt: text(data.get("publishedAt")) || null,
      sourceUrl: text(data.get("sourceUrl")),
      slug: text(data.get("slug")),
      metaTitleEn: text(data.get("metaTitleEn")),
      metaTitleAm: text(data.get("metaTitleAm")),
      metaDescriptionEn: text(data.get("metaDescriptionEn")),
      metaDescriptionAm: text(data.get("metaDescriptionAm")),
    };

    try {
      const response = await fetch(selected ? `/api/admin/properties/${encodeURIComponent(selected.id)}` : "/api/admin/properties", {
        method: selected ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json() as { id?: string; error?: string };
      if (!response.ok) {
        setError(result.error || "Property could not be saved.");
        return;
      }
      await refreshProperties();
      setSelectedId(result.id || selected?.id || null);
      setNotice(selected ? "Property updated." : "Property created.");
      router.refresh();
    } catch (saveError) {
      console.error("Could not save property.", saveError);
      setError("Property could not be saved. Check the connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  async function removeProperty() {
    if (!selected || !window.confirm(`Permanently delete ${selected.title}?`)) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/properties/${encodeURIComponent(selected.id)}`, { method: "DELETE" });
      if (!response.ok) {
        const result = await response.json() as { error?: string };
        setError(result.error || "Property could not be deleted.");
        return;
      }
      setProperties((current) => current.filter((property) => property.id !== selected.id));
      createNew();
      setNotice("Property deleted.");
      router.refresh();
    } catch (deleteError) {
      console.error("Could not delete property.", deleteError);
      setError("Property could not be deleted. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-workspace">
      <aside className="admin-sidebar">
        <div className="admin-section-heading"><h2>Property catalog</h2><span>{properties.length}</span></div>
        <button className="button button-primary button-full" type="button" onClick={createNew}>+ Add property</button>
        <div className="admin-selection-list">
          {properties.map((property) => (
            <button type="button" key={property.id} className={selectedId === property.id ? "is-selected" : ""} onClick={() => chooseProperty(property)}>
              <strong>{property.title}</strong>
              <span>{property.referenceNumber} · {property.location.neighborhood}</span>
            </button>
          ))}
        </div>
      </aside>

      <form className="admin-editor" key={formKey} onSubmit={submit}>
        <div className="admin-editor-heading">
          <div><p className="eyebrow">{selected ? "Edit listing" : "New listing"}</p><h2>{selected?.title || "Create a property"}</h2></div>
          {selected && <button className="button button-danger" type="button" disabled={saving} onClick={removeProperty}>Delete</button>}
        </div>
        <div className="admin-form-grid">
          <label>Reference number<input name="referenceNumber" required maxLength={60} defaultValue={selected?.referenceNumber || ""} /></label>
          <label>SEO slug<input name="slug" required maxLength={100} defaultValue={selected?.slug || ""} placeholder="auto-generated-from-title" /></label>
          <label>Title (English)<input name="title" required maxLength={200} defaultValue={selected?.title || ""} /></label>
          <label>Title (Amharic)<input name="titleAm" required maxLength={200} defaultValue={selected?.titleAm || ""} /></label>
          <label>Category<select name="category" defaultValue={selected?.category || "sale"}><option value="sale">For sale</option><option value="rent">For rent</option></select></label>
          <label>Property type<select name="type" defaultValue={selected?.type || "apartment"}>{types.map((type) => <option value={type} key={type}>{type}</option>)}</select></label>
          <label>Status<select name="status" defaultValue={selected?.status || "available"}>{statuses.map((status) => <option value={status} key={status}>{status.replaceAll("_", " ")}</option>)}</select></label>
          <label>City<input name="city" required defaultValue={selected?.location.city || "Addis Ababa"} /></label>
          <label>Sub-city<input name="subCity" defaultValue={selected?.location.subCity || ""} /></label>
          <label>Neighborhood<input name="neighborhood" required defaultValue={selected?.location.neighborhood || ""} /></label>
          <label>Price (ETB)<input name="priceETB" type="number" min="0" step="1" defaultValue={selected?.priceETB ?? ""} /></label>
          <label>Price / sqm (ETB)<input name="pricePerSqmETB" type="number" min="0" step="1" defaultValue={selected?.pricePerSqmETB ?? ""} /></label>
          <label>Price range minimum (ETB)<input name="priceRangeMinETB" type="number" min="0" step="1" defaultValue={selected?.priceRangeETB?.min ?? ""} /></label>
          <label>Price range maximum (ETB)<input name="priceRangeMaxETB" type="number" min="0" step="1" defaultValue={selected?.priceRangeETB?.max ?? ""} /></label>
          <label>Size (sqm)<input name="sizeSqm" type="number" min="0" step="0.01" defaultValue={selected?.specs.sizeSqm ?? ""} /></label>
          <label>Source area label<input name="sourceAreaLabel" defaultValue={selected?.sourceAreaLabel || ""} /></label>
          <label>Bedrooms<input name="bedrooms" type="number" min="0" step="1" defaultValue={selected?.specs.bedrooms ?? 0} /></label>
          <label>Bathrooms<input name="bathrooms" type="number" min="0" step="1" defaultValue={selected?.specs.bathrooms ?? 0} /></label>
          <label>Published date<input name="publishedAt" type="date" defaultValue={selected?.publishedAt?.slice(0, 10) || ""} /></label>
          <label>Official source URL<input name="sourceUrl" type="url" defaultValue={selected?.sourceUrl || "https://temerpropertieset.com/projects/"} /></label>
        </div>
        <label>Description (English)<textarea name="description" rows={4} required maxLength={5000} defaultValue={selected?.description || ""} /></label>
        <label>Description (Amharic)<textarea name="descriptionAm" rows={4} required maxLength={5000} defaultValue={selected?.descriptionAm || ""} /></label>
        <div className="admin-form-grid">
          <label>Amenities (English, comma-separated)<textarea name="amenities" rows={3} defaultValue={selected?.amenities.join(", ") || ""} /></label>
          <label>Amenities (Amharic, comma-separated)<textarea name="amenitiesAm" rows={3} defaultValue={selected?.amenitiesAm?.join(", ") || ""} /></label>
        </div>
        <fieldset className="admin-checkbox-row">
          <legend>Listing highlights</legend>
          <label><input name="featured" type="checkbox" defaultChecked={selected?.featured || false} /> Featured</label>
          <label><input name="verified" type="checkbox" defaultChecked={selected?.verified || false} /> Verified</label>
        </fieldset>

        <section className="admin-photo-editor">
          <div className="admin-editor-heading"><div><p className="eyebrow">Gallery</p><h3>Photos and order</h3></div><label className="button button-outline admin-upload-button">Upload images<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => void uploadImages(event.currentTarget.files)} /></label></div>
          <p>JPEG, PNG or WebP, up to 8 MB each. Use Move up/down to set the gallery order.</p>
          <ol className="admin-photo-list">
            {images.map((image, index) => (
              <li key={`${image}-${index}`}><img src={image} alt={`Listing image ${index + 1}`} /><span title={image}>{image}</span>
                <button type="button" disabled={index === 0} onClick={() => setImages((current) => { const next = [...current]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; return next; })}>Move up</button>
                <button type="button" disabled={index === images.length - 1} onClick={() => setImages((current) => { const next = [...current]; [next[index], next[index + 1]] = [next[index + 1], next[index]]; return next; })}>Move down</button>
                <button type="button" disabled={images.length === 1} onClick={() => setImages((current) => current.filter((_, position) => position !== index))}>Remove</button>
              </li>
            ))}
          </ol>
        </section>

        <fieldset className="admin-seo-fields">
          <legend>Search engine metadata</legend>
          <label>Meta title (English)<input name="metaTitleEn" maxLength={200} defaultValue={selected?.metaTitleEn || selected?.title || ""} /></label>
          <label>Meta title (Amharic)<input name="metaTitleAm" maxLength={200} defaultValue={selected?.metaTitleAm || selected?.titleAm || ""} /></label>
          <label>Meta description (English)<textarea name="metaDescriptionEn" maxLength={300} rows={2} defaultValue={selected?.metaDescriptionEn || selected?.description.slice(0, 300) || ""} /></label>
          <label>Meta description (Amharic)<textarea name="metaDescriptionAm" maxLength={300} rows={2} defaultValue={selected?.metaDescriptionAm || selected?.descriptionAm.slice(0, 300) || ""} /></label>
        </fieldset>
        <p className="admin-feedback" role="status">{notice}</p>
        <p className="admin-auth-error" role="alert">{error}</p>
        <button className="button button-primary" type="submit" disabled={saving}>{saving ? "Saving…" : selected ? "Save property" : "Create property"}</button>
      </form>
    </div>
  );
}
