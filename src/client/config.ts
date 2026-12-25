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
  logo: { initials: "TP", subtitle: "REAL ESTATE" },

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
    primary: "#0f172a",
    primaryHover: "#1e293b",
    secondary: "#334155",
    accent: "#c89b3c",
    accentHover: "#d6ad59",
    accentStrong: "#735719",
    accentSoft: "#f9f3e3",
    /** Home page logo and hero number. */
    highlight: "#16a34a",
  },

  images: {
    fallback: "/images/exterior.svg",
    about: "/images/exterior.svg",
    apartments: "/images/living.svg",
    commercial: "/images/plan.svg",
    all: "/images/exterior.svg",
  },
} as const;
