"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { dictionary, type Language } from "@/i18n";
import { formatPrice } from "@/features/properties/format";
import { emptyListingFilters, filterProperties, type ListingFilters } from "@/features/catalog/filters";
import { localizedPath } from "@/features/site/paths";
import { PropertyCard } from "@/features/properties/PropertyCard";
import type { CompanyProfile } from "@/features/content/types";
import type { Property } from "@/features/properties/types";

interface CatalogProps {
  locale: Language;
  properties: Property[];
  companyProfile: CompanyProfile;
  category?: "sale" | "rent";
  initialFilters?: Partial<ListingFilters>;
}

export function Catalog({ locale, properties, companyProfile, category, initialFilters }: CatalogProps) {
  const t = dictionary(locale);
  const router = useRouter();
  const [filters, setFilters] = useState<ListingFilters>({
    ...emptyListingFilters,
    ...initialFilters,
    category: category || initialFilters?.category || "",
  });
  const [sortOrder, setSortOrder] = useState("featured");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [priceRangeError, setPriceRangeError] = useState(false);

  const neighborhoods = [...new Set(properties.map((property) => property.location.neighborhood))];
  const results = useMemo(() => {
    const matching = filterProperties(properties, filters).filter((property) => !category || property.category === category);
    return matching.sort((a, b) => {
      const aPrice = a.priceETB ?? a.priceRangeETB?.min ?? Number.POSITIVE_INFINITY;
      const bPrice = b.priceETB ?? b.priceRangeETB?.min ?? Number.POSITIVE_INFINITY;
      if (sortOrder === "price-low") return aPrice - bPrice;
      if (sortOrder === "price-high") return bPrice - aPrice;
      if (sortOrder === "newest") return (b.publishedAt || "").localeCompare(a.publishedAt || "");
      return Number(b.featured) - Number(a.featured) || (b.publishedAt || "").localeCompare(a.publishedAt || "");
    });
  }, [category, filters, properties, sortOrder]);

  const propertyTypeLabels: Record<string, string> = {
    home: t.homesAndVillas,
    apartment: t.apartments,
    house: t.houses,
    villa: t.villas,
    commercial: t.commercial,
    land: t.land,
    "commercial-land": t.commercialAndLand,
  };
  const activeFilters = [
    filters.location ? `${t.location}: ${filters.location}` : "",
    filters.category && !category ? `${t.category}: ${filters.category === "sale" ? t.sale : t.rent}` : "",
    filters.type ? `${t.propertyType}: ${propertyTypeLabels[filters.type] || filters.type}` : "",
    filters.bedrooms ? `${t.bedrooms}: ${filters.bedrooms}+` : "",
    filters.bathrooms ? `${t.bathrooms}: ${filters.bathrooms}+` : "",
    filters.size ? `${t.minimumSize}: ${filters.size} ${t.sizeUnit}` : "",
    filters.min ? `${t.min}: ${formatPrice(Number(filters.min))}` : "",
    filters.max ? `${t.max}: ${formatPrice(Number(filters.max))}` : "",
    filters.amenities ? `${t.amenities}: ${filters.amenities}` : "",
  ].filter(Boolean);

  function updateFilter<K extends keyof ListingFilters>(key: K, value: ListingFilters[K]) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function clearFilters() {
    setFilters({ ...emptyListingFilters, category: category || "" });
    setSortOrder("featured");
    setPriceRangeError(false);
  }

  function selectCategory(value: string) {
    if (category) {
      if (value !== category) router.push(value ? localizedPath(locale, value) : localizedPath(locale, "search"));
      return;
    }
    updateFilter("category", value);
  }

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const minimum = filters.min ? Number(filters.min) : null;
    const maximum = filters.max ? Number(filters.max) : null;
    if (minimum !== null && maximum !== null && minimum > maximum) {
      setPriceRangeError(true);
      return;
    }
    setPriceRangeError(false);
    setFiltersOpen(false);
  }

  return (
    <section className="catalog-section">
      <div className="catalog-topline">
        <p>{t.browseHomes}</p>
        <span>{properties.filter((property) => !category || property.category === category).length} {t.listingsAvailable}</span>
      </div>
      <p className="catalog-source-note">{t.dataAccuracyNote}</p>
      <div className="catalog-toolbar">
        <div className="filter-chip-list" role="group" aria-label={t.quickFilters}>
          <button type="button" className="filter-chip" aria-pressed={!filters.category && !category} onClick={() => selectCategory("")}>{t.all}</button>
          <button type="button" className="filter-chip" aria-pressed={filters.category === "sale" || category === "sale"} onClick={() => selectCategory("sale")}>{t.sale}</button>
          <button type="button" className="filter-chip" aria-pressed={filters.category === "rent" || category === "rent"} onClick={() => selectCategory("rent")}>{t.rent}</button>
          <span className="filter-chip-divider" aria-hidden="true" />
          <button type="button" className="filter-chip" aria-pressed={!filters.location} onClick={() => updateFilter("location", "")}>{t.allAreas}</button>
          {neighborhoods.map((neighborhood) => (
            <button key={neighborhood} type="button" className="filter-chip" aria-pressed={filters.location === neighborhood} onClick={() => updateFilter("location", neighborhood)}>
              {neighborhood}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="filter-toggle"
          aria-expanded={filtersOpen}
          aria-controls="filterPanel"
          onClick={() => setFiltersOpen((open) => !open)}
        >
          <span aria-hidden="true">☷</span>{t.advancedFilters}
        </button>
        {activeFilters.length > 0 && (
          <div className="active-filter-row">
            <div><span className="active-filter-heading">{t.activeFilters}</span><div className="active-filter-chips">{activeFilters.map((label) => <span className="active-filter-chip" key={label}>{label}</span>)}</div></div>
            <button type="button" className="clear-all-button" onClick={clearFilters}>{t.clearAll}</button>
          </div>
        )}
      </div>
      <div className={`catalog-layout${filtersOpen ? " filters-open" : ""}`}>
        <aside className="filter-panel" id="filterPanel">
          <div className="filter-heading"><h2>{t.refineSearch}</h2><span aria-hidden="true">⌕</span></div>
          <form onSubmit={applyFilters}>
            <label>{t.location}<input name="location" value={filters.location} onChange={(event) => updateFilter("location", event.target.value)} placeholder={t.locationPlaceholder} /></label>
            <label>
              {t.propertyType}
              <select name="type" value={filters.type} onChange={(event) => updateFilter("type", event.target.value)}>
                <option value="">{t.allPropertyTypes}</option>
                <option value="home">{t.homesAndVillas}</option>
                <option value="apartment">{t.apartments}</option>
                <option value="house">{t.houses}</option>
                <option value="villa">{t.villas}</option>
                <option value="commercial">{t.commercial}</option>
                <option value="land">{t.land}</option>
                <option value="commercial-land">{t.commercialAndLand}</option>
              </select>
            </label>
            {!category && (
              <label>
                {t.category}
                <select name="category" value={filters.category} onChange={(event) => updateFilter("category", event.target.value)}>
                  <option value="">{t.anyCategory}</option>
                  <option value="sale">{t.sale}</option>
                  <option value="rent">{t.rent}</option>
                </select>
              </label>
            )}
            <div className="filter-field">
              <span>{t.priceRangeEtb}</span>
              <div className="range-grid">
                <label className="sr-only">{t.minimumPrice}<input type="number" min="0" value={filters.min} aria-invalid={priceRangeError} aria-describedby={priceRangeError ? "price-range-error" : undefined} onChange={(event) => { setPriceRangeError(false); updateFilter("min", event.target.value); }} placeholder={t.min} /></label>
                <label className="sr-only">{t.maximumPrice}<input type="number" min="0" value={filters.max} aria-invalid={priceRangeError} aria-describedby={priceRangeError ? "price-range-error" : undefined} onChange={(event) => { setPriceRangeError(false); updateFilter("max", event.target.value); }} placeholder={t.max} /></label>
              </div>
              {priceRangeError && <p className="filter-validation-error" id="price-range-error" role="alert">{t.priceRangeInvalid}</p>}
            </div>
            <label>
              {t.minimumBedrooms}
              <select value={filters.bedrooms} onChange={(event) => updateFilter("bedrooms", event.target.value)}>
                <option value="">{t.any}</option>
                {[1, 2, 3, 4].map((number) => <option value={number} key={number}>{number}+</option>)}
              </select>
            </label>
            <label>
              {t.minimumBathrooms}
              <select value={filters.bathrooms} onChange={(event) => updateFilter("bathrooms", event.target.value)}>
                <option value="">{t.any}</option>
                {[1, 2, 3, 4].map((number) => <option value={number} key={number}>{number}+</option>)}
              </select>
            </label>
            <label>{t.minimumSize}<input type="number" min="0" value={filters.size} onChange={(event) => updateFilter("size", event.target.value)} placeholder="120" /></label>
            <label>{t.amenitySearch}<input value={filters.amenities} onChange={(event) => updateFilter("amenities", event.target.value)} placeholder={t.amenityPlaceholder} /></label>
            <div className="filter-actions"><button type="submit" className="button button-primary">{t.applyFilters}<span aria-hidden="true">↗</span></button></div>
          </form>
        </aside>
        <div className="catalog-results">
          <div className="results-heading">
            <div><p className="eyebrow">{t.curatedHomes}</p><h2 aria-live="polite">{results.length} {t.propertiesFound}</h2></div>
            <label>{t.sortBy}
              <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} aria-label={t.sortBy}>
                <option value="featured">{t.recommended}</option>
                <option value="price-low">{t.priceLowHigh}</option>
                <option value="price-high">{t.priceHighLow}</option>
                <option value="newest">{t.newest}</option>
              </select>
            </label>
          </div>
          {results.length > 0 ? (
            <div className="property-grid">
              {results.map((property, index) => <PropertyCard key={property.id} property={property} companyProfile={companyProfile} locale={locale} index={index} />)}
            </div>
          ) : (
            <div className="empty-state"><span aria-hidden="true">⌕</span><h3>{t.noResultsTitle}</h3><p>{t.noResults}</p><button className="button button-outline" type="button" onClick={clearFilters}>{t.clearFilters}</button></div>
          )}
        </div>
      </div>
    </section>
  );
}
