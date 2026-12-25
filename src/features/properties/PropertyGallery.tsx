"use client";

import { useState } from "react";
import { dictionary, type Language } from "@/i18n";
import type { Property } from "@/features/properties/types";

export function PropertyGallery({ property, locale }: { property: Property; locale: Language }) {
  const t = dictionary(locale);
  const [activeIndex, setActiveIndex] = useState(0);
  const showImage = (index: number) => {
    setActiveIndex((index + property.images.length) % property.images.length);
  };

  return (
    <div className="gallery">
      <div className="gallery-main">
        <img id="galleryMainImage" src={property.images[activeIndex]} alt={`${property.title}, ${property.location.neighborhood} (${activeIndex + 1}/${property.images.length})`} fetchPriority="high" />
        <button className="gallery-arrow gallery-prev" type="button" aria-label={t.previousImage} onClick={() => showImage(activeIndex - 1)}>←</button>
        <button className="gallery-arrow gallery-next" type="button" aria-label={t.nextImage} onClick={() => showImage(activeIndex + 1)}>→</button>
        <span className="gallery-count">{String(activeIndex + 1).padStart(2, "0")} / {String(property.images.length).padStart(2, "0")}</span>
      </div>
      <div className="gallery-thumbnails" role="group" aria-label={t.chooseImage}>
        {property.images.map((image, index) => (
          <button
            className={`gallery-thumb${index === activeIndex ? " active" : ""}`}
            key={image}
            type="button"
            aria-label={`${t.showImage} ${index + 1}`}
            aria-pressed={index === activeIndex}
            onClick={() => showImage(index)}
          >
            <img src={image} alt="" loading="lazy" />
          </button>
        ))}
      </div>
    </div>
  );
}
