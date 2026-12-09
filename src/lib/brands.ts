// Brand landing pages live at the site root: /rolex, /omega, /tag-heuer.

export const brandSlug = (brand: string) =>
  brand
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const brandPath = (brand: string) => "/" + brandSlug(brand);

/** Paths that are real pages, so a brand can never take them over. */
export const RESERVED_PATHS = new Set([
  "about",
  "account",
  "admin",
  "api",
  "authenticate",
  "brands",
  "buyer-terms",
  "collection",
  "contact",
  "privacy",
  "saved",
  "sell",
  "source",
  "terms",
  "watches",
]);
