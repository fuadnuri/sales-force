"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { dictionary, type Language } from "@/i18n";
import { localizedPath } from "@/lib/site";

export function SearchForm({ locale }: { locale: Language }) {
  const t = dictionary(locale);
  const router = useRouter();
  const [location, setLocation] = useState("");
  const [priceRange, setPriceRange] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [bathrooms, setBathrooms] = useState("");

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (location.trim()) params.set("location", location.trim());
    if (bedrooms) params.set("bedrooms", bedrooms);
    if (bathrooms) params.set("bathrooms", bathrooms);
    const [min, max] = priceRange.split(":");
    if (min) params.set("min", min);
    if (max) params.set("max", max);
    router.push(`${localizedPath(locale, "search")}${params.size ? `?${params}` : ""}`);
  }

  return (
    <form className="quick-search" role="search" onSubmit={submitSearch}>
      <div className="search-location-group">
        <label className="search-location">
          <span className="sr-only">{t.location}</span>
          <input name="location" value={location} onChange={(event) => setLocation(event.target.value)} placeholder={t.locationPlaceholder} autoComplete="off" />
        </label>
        <button type="submit" className="button button-primary search-submit" aria-label={t.searchCta}><span aria-hidden="true">⌕</span></button>
      </div>
      <label className="search-price">
        <span className="sr-only">{t.priceRangeEtb}</span>
        <select name="price" value={priceRange} onChange={(event) => setPriceRange(event.target.value)}>
          <option value="">{t.priceLabel}</option>
          <option value=":10000000">{t.priceUnder10M}</option>
          <option value="10000000:25000000">{t.price10to25M}</option>
          <option value="25000000:">{t.priceOver25M}</option>
        </select>
      </label>
      <label className="search-bedrooms">
        <span className="sr-only">{t.minimumBedrooms}</span>
        <select name="bedrooms" value={bedrooms} onChange={(event) => setBedrooms(event.target.value)}>
          <option value="">{t.bedrooms}</option>
          {[1, 2, 3, 4].map((count) => <option key={count} value={count}>{count}+ {t.bedrooms.toLowerCase()}</option>)}
        </select>
      </label>
      <label className="search-bathrooms">
        <span className="sr-only">{t.minimumBathrooms}</span>
        <select name="bathrooms" value={bathrooms} onChange={(event) => setBathrooms(event.target.value)}>
          <option value="">{t.bathrooms}</option>
          {[1, 2, 3, 4].map((count) => <option key={count} value={count}>{count}+ {t.bathrooms.toLowerCase()}</option>)}
        </select>
      </label>
      <Link className="search-more" href={localizedPath(locale, "search")}>{t.advancedFilters}</Link>
    </form>
  );
}
