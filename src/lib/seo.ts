// SEO copy and structured data for watch listings. Pure functions with no
// server imports, so the admin editor can preview the same generated text.
//
// The write-up uses only facts stored on the listing. It never claims
// servicing, warranty or delivery terms: the store adds those in its own
// words (Paulo's note, the warranty setting) when they are true.
import type { Watch } from "./types";

type Listing = Pick<
  Watch,
  | "slug"
  | "brand"
  | "model"
  | "reference"
  | "year"
  | "condition"
  | "price"
  | "currency"
  | "box"
  | "papers"
  | "diameter"
  | "movement"
  | "caseMaterial"
  | "dial"
  | "bracelet"
  | "waterResistance"
  | "bezel"
  | "crystal"
  | "caseback"
  | "calibre"
  | "powerReserve"
  | "defects"
  | "sellerType"
  | "availability"
>;

export type SeoContext = { siteName: string; location: string };

const clean = (value?: string | null) => (value || "").trim();
const formatPrice = (amount: number) =>
  amount > 0
    ? "N$ " +
      new Intl.NumberFormat("en-NA", { maximumFractionDigits: 0 }).format(amount)
    : "Price on request";

/** "a" or "an" for the word that follows. */
const article = (word: string) =>
  /^(8|11|18)\b|^[aeiou]/i.test(word) && !/^(one|uni|eu)/i.test(word)
    ? "an"
    : "a";
/** Lower-case the first word only when it is an ordinary word, keeping names. */
const COMMON =
  /^(automatic|manual|hand-wound|self-winding|mechanical|quartz|black|white|blue|green|silver|grey|gray|brown|champagne|cream|ivory|steel|stainless|leather|rubber|nato|fabric|metal|ceramic|sapphire|aluminium|aluminum|gold|yellow|rose|white|platinum|titanium|bronze|screw-down|exhibition|display|solid|domed|acrylic|mineral|rotating|fixed|fluted|smooth|bidirectional|unidirectional|tachymeter)\b/i;
const softCase = (text: string) =>
  COMMON.test(text) ? text[0].toLowerCase() + text.slice(1) : text;

/** Stable small hash so each listing gets its own, but repeatable, wording. */
function pick<T>(seed: string, options: readonly T[]): T {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return options[Math.abs(h) % options.length];
}

/** "Rolex Day-Date 36 ref. 16013": brand, model and reference. */
export function watchName(w: Pick<Watch, "brand" | "model" | "reference">) {
  const ref = clean(w.reference);
  return [w.brand, w.model, ref ? "ref. " + ref : ""].filter(Boolean).join(" ");
}

export function inclusions(w: Pick<Watch, "box" | "papers">) {
  if (w.box && w.papers) return "box and papers";
  if (w.box) return "original box";
  if (w.papers) return "original papers";
  return "";
}

function truncate(text: string, max: number) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,.;:\s]+$/, "") + "…";
}

const SITE = "Luxury Time Namibia";

/**
 * <title>: "Brand Model Ref. 123 | Pre-owned | Luxury Time Namibia", under 60
 * characters where possible. Always the full store name, never "Luxury Time"
 * alone (a South African dealer uses that name).
 */
export function seoTitle(w: Listing & { seoTitle?: string | null }) {
  const custom = clean(w.seoTitle);
  if (custom) return custom.includes(SITE) ? custom : `${custom} | ${SITE}`;
  const ref = clean(w.reference);
  const base = `${w.brand} ${w.model}`;
  // Keep the reference before "Pre-owned" when space runs out: buyers search
  // by reference.
  const options = [
    ref ? `${base} Ref. ${ref} | Pre-owned | ${SITE}` : "",
    ref ? `${base} Ref. ${ref} | ${SITE}` : "",
    `${base} | Pre-owned | ${SITE}`,
    `${base} | ${SITE}`,
  ].filter(Boolean);
  return options.find((t) => t.length <= 60) || options.at(-1)!;
}

/** Meta description: under ~155 characters, with the facts buyers search for. */
export function seoDescription(
  w: Listing & { seoDescription?: string | null },
  ctx: SeoContext,
) {
  if (clean(w.seoDescription)) return clean(w.seoDescription);
  const facts = [
    w.year ? String(w.year) : "",
    w.condition ? w.condition.toLowerCase() + " condition" : "",
    inclusions(w),
  ].filter(Boolean);
  const text =
    `Pre-owned ${watchName(w)}` +
    (facts.length ? ", " + facts.join(", ") : "") +
    (w.availability === "SOLD"
      ? `. Sold by ${ctx.siteName} in ${ctx.location.split(",")[0]}.`
      : `. ${formatPrice(w.price)}. Inspected and certified by ${ctx.siteName}, ${ctx.location.split(",")[0]}.`);
  return truncate(text, 158);
}

/** Join a list as "a, b and c". */
const list = (items: string[]) =>
  items.length > 1
    ? items.slice(0, -1).join(", ") + " and " + items.at(-1)
    : items[0] || "";

/**
 * Description built from the listing's own details, in short sections:
 * Overview, Dial and case, Movement, Condition and set. Each section starts
 * with a "## Heading" line, which the watch page shows as a subheading.
 */
export function generateWriteUp(w: Listing, ctx: SeoContext) {
  const name = watchName(w);
  const seed = w.slug || name;
  const sections: [string, string][] = [];

  // Overview
  const opener = pick(seed, [
    `This pre-owned ${name} is available from ${ctx.siteName} in ${ctx.location}.`,
    `${ctx.siteName} offers this pre-owned ${name} in ${ctx.location}.`,
    `A pre-owned ${name}, available now from ${ctx.siteName} in ${ctx.location}.`,
  ]);
  const age = w.year
    ? ` It dates from ${w.year} and is graded ${w.condition.toLowerCase()}.`
    : ` It is graded ${w.condition.toLowerCase()}.`;
  const owner =
    w.sellerType === "THIRD_PARTY"
      ? " It is sold on behalf of a private seller, and our team checked it before listing."
      : ` It is from ${ctx.siteName}'s own stock.`;
  const price =
    w.availability === "SOLD"
      ? " This watch has been sold."
      : w.availability === "RESERVED"
        ? " It is currently reserved."
        : w.price > 0
          ? ` The price is ${formatPrice(w.price)}.`
          : " Price on request.";
  sections.push(["Overview", opener + age + owner + price]);

  // Dial and case
  const caseParts: string[] = [];
  const caseBits = [clean(w.diameter), softCase(clean(w.caseMaterial))]
    .filter(Boolean)
    .join(" ");
  if (caseBits) caseParts.push(`${article(caseBits)} ${caseBits} case`);
  if (clean(w.bezel)) caseParts.push(`${softCase(clean(w.bezel))} bezel`.replace(/bezel bezel$/i, "bezel"));
  if (clean(w.crystal)) caseParts.push(`${softCase(clean(w.crystal))} crystal`.replace(/crystal crystal$/i, "crystal"));
  if (clean(w.caseback)) caseParts.push(`${softCase(clean(w.caseback))} caseback`.replace(/caseback caseback$/i, "caseback"));
  const dialSentences: string[] = [];
  if (caseParts.length)
    dialSentences.push(`The ${w.brand} ${w.model} has ${list(caseParts)}.`);
  if (clean(w.dial)) {
    const dial = softCase(clean(w.dial));
    dialSentences.push(
      `The dial is ${article(dial)} ${dial}${/\bdial\b/i.test(dial) ? "" : " dial"}.`.replace(
        /^The dial is (an?) (.*) dial\.$/,
        "It has $1 $2 dial.",
      ),
    );
  }
  if (clean(w.bracelet)) {
    const strap = softCase(clean(w.bracelet));
    dialSentences.push(
      `It is fitted with ${article(strap)} ${strap}${/\b(bracelet|strap)\b/i.test(strap) ? "" : " bracelet"}.`,
    );
  }
  if (clean(w.waterResistance))
    dialSentences.push(`Water resistance is rated at ${clean(w.waterResistance)}.`);
  if (dialSentences.length) sections.push(["Dial and case", dialSentences.join(" ")]);

  // Movement
  const movementSentences: string[] = [];
  if (clean(w.movement)) {
    const movement = softCase(clean(w.movement));
    movementSentences.push(
      `It runs on ${article(movement)} ${movement}${/\b(movement|calibre|caliber)\b/i.test(movement) ? "" : " movement"}${clean(w.calibre) ? `, calibre ${clean(w.calibre)}` : ""}.`,
    );
  } else if (clean(w.calibre))
    movementSentences.push(`It uses calibre ${clean(w.calibre)}.`);
  if (clean(w.powerReserve))
    movementSentences.push(`The power reserve is ${clean(w.powerReserve)}.`);
  if (movementSentences.length) sections.push(["Movement", movementSentences.join(" ")]);

  // Condition and set
  const included = inclusions(w);
  let condition = `Condition: ${w.condition.toLowerCase()}. `;
  condition += included
    ? `It comes with its ${included}.`
    : "It is sold without the original box or papers.";
  if (clean(w.defects))
    condition += " Wear and marks are listed in the condition notes below.";
  sections.push(["Condition and set", condition]);

  return sections.map(([h, t]) => `## ${h}\n${t}`).join("\n\n");
}

/** Split a write-up into sections for display. "## Heading" starts one. */
export function writeUpSections(text: string) {
  const sections: { heading: string | null; paragraphs: string[] }[] = [];
  for (const block of text.split(/\n{2,}/)) {
    const lines = block.split("\n");
    if (lines[0].startsWith("## ")) {
      sections.push({
        heading: lines[0].slice(3).trim(),
        paragraphs: [lines.slice(1).join(" ").trim()].filter(Boolean),
      });
    } else if (block.trim()) {
      const last = sections.at(-1);
      if (last) last.paragraphs.push(block.trim());
      else sections.push({ heading: null, paragraphs: [block.trim()] });
    }
  }
  return sections;
}

export function writeUpFor(
  w: Listing & { writeUp?: string | null },
  ctx: SeoContext,
) {
  return clean(w.writeUp) || generateWriteUp(w, ctx);
}

/** schema.org Product + Offer, for Google's product results. */
export function productJsonLd(
  w: Listing & { images: string[]; seoDescription?: string | null },
  url: string,
  ctx: SeoContext,
) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: watchName(w),
    brand: { "@type": "Brand", name: w.brand },
    model: w.model,
    ...(clean(w.reference)
      ? { mpn: clean(w.reference), sku: clean(w.reference) }
      : {}),
    ...(w.year ? { productionDate: String(w.year) } : {}),
    image: w.images,
    description: seoDescription(w, ctx),
    category: "Wristwatches",
    url,
    offers: {
      "@type": "Offer",
      url,
      ...(w.price > 0
        ? { price: w.price.toFixed(2), priceCurrency: w.currency || "NAD" }
        : {}),
      itemCondition: "https://schema.org/UsedCondition",
      availability:
        w.availability === "SOLD"
          ? "https://schema.org/SoldOut"
          : w.availability === "RESERVED"
            ? "https://schema.org/LimitedAvailability"
            : "https://schema.org/InStock",
      seller: { "@type": "Organization", name: ctx.siteName },
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/** Safe for <script type="application/ld+json">. */
export const jsonLd = (data: unknown) =>
  JSON.stringify(data).replace(/</g, "\\u003c");
