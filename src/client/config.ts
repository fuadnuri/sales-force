/**
 * Everything that changes from client to client, together with ./copy, ./seed.ts and ./properties.json.
 * Keep this file free of imports: the CMS config and the seed script load it outside Next.js.
 */
export const siteConfig = {
  /** Short lowercase identifier, used for cookie names. */
  id: "temer",
  name: "Temer Properties",
  shortName: "Temer",
  tagline: "Ethiopian Real Estate",
  description:
    "Explore residential apartments and commercial properties for sale and rent from Temer Properties in Addis Ababa, Ethiopia.",
  /** `src` is an image under public/; while empty, a text mark built from the initials is shown. */
  logo: { src: "/images/logo.png" as string, width: 166, height: 192, initials: "TP", subtitle: "PROPERTIES" },
  /** Short call-center number; leave empty to hide it. */
  hotline: "6033" as string,
  social: [
    { label: "Facebook", url: "https://www.facebook.com/temerproperties" },
    { label: "YouTube", url: "https://www.youtube.com/@TemerProperties" },
    { label: "Instagram", url: "https://www.instagram.com/temerproperties" },
    { label: "TikTok", url: "https://www.tiktok.com/@temer_properties" },
    { label: "LinkedIn", url: "https://www.linkedin.com/company/temer-realestate/" },
    { label: "Telegram", url: "https://t.me/temer_properties" },
    { label: "X", url: "https://x.com/TemerProperties" },
  ],

  /** The first locale is the default. To add one, also add src/i18n/<code>.ts and ./copy/<code>.ts. */
  locales: [
    { code: "en", label: "English", switchLabel: "EN", hreflang: "en", intl: "en-ET", ogLocale: "en_US" },
    { code: "am", label: "አማርኛ", switchLabel: "አማ", hreflang: "am", intl: "am-ET", ogLocale: "am_ET" },
  ],

  currency: "ETB",
  /** Quick-search price choices; `value` is "min:max" and the label is a wording key. */
  priceBands: [
    { value: ":10000000", label: "priceUnder10M" },
    { value: "10000000:25000000", label: "price10to25M" },
    { value: "25000000:", label: "priceOver25M" },
  ],
  phonePlaceholder: "+251 9...",
  /** Used for listings that have no reference number of their own. */
  referencePrefix: "TEM",

  address: { locality: "Addis Ababa", country: "ET" },

  theme: {
    primary: "#2d3e1e",
    primaryHover: "#3f5529",
    secondary: "#4a5a38",
    accent: "#84a441",
    accentHover: "#6da042",
    /** Darker accent for small text on white. */
    accentStrong: "#5c742c",
    accentSoft: "#f1f5e9",
    highlight: "#84a441",
    button: "#84a441",
    footer: "#84a441",
  },

  images: {
    fallback: "/images/exterior.svg",
    hero: "/images/hero-apartments.svg",
    about: "/images/exterior.svg",
    apartments: "/images/living.svg",
    commercial: "/images/plan.svg",
    all: "/images/exterior.svg",
  },
} as const;
