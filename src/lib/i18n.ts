import de from "@/i18n/de";
import af from "@/i18n/af";
import pt from "@/i18n/pt";
import fr from "@/i18n/fr";

/** Languages offered by the language button. English is the source text. */
export const LANGS = [
  { code: "en", label: "English", short: "EN", locale: "en-NA" },
  { code: "de", label: "Deutsch", short: "DE", locale: "de-DE" },
  { code: "af", label: "Afrikaans", short: "AF", locale: "af-ZA" },
  { code: "pt", label: "Português", short: "PT", locale: "pt-PT" },
  { code: "fr", label: "Français", short: "FR", locale: "fr-FR" },
] as const;
export type Lang = (typeof LANGS)[number]["code"];

/** Display currencies. Prices are set and paid in N$. */
export const CURRENCIES = [
  { code: "NAD", label: "Namibian dollar", symbol: "N$" },
  { code: "ZAR", label: "South African rand", symbol: "R" },
  { code: "USD", label: "US dollar", symbol: "US$" },
  { code: "EUR", label: "Euro", symbol: "€" },
  { code: "GBP", label: "British pound", symbol: "£" },
] as const;
export type Currency = (typeof CURRENCIES)[number]["code"];
/** Units of each currency per 1 N$. */
export type Rates = Partial<Record<Currency, number>> & { fetchedAt?: string };

export const LANG_COOKIE = "lt_lang";
export const CURRENCY_COOKIE = "lt_cur";

const DICTS: Record<Exclude<Lang, "en">, Record<string, string>> = {
  de,
  af,
  pt,
  fr,
};

export const isLang = (v: unknown): v is Lang =>
  LANGS.some((l) => l.code === v);
export const isCurrency = (v: unknown): v is Currency =>
  CURRENCIES.some((c) => c.code === v);
export const localeOf = (lang: Lang) =>
  LANGS.find((l) => l.code === lang)?.locale || "en-NA";

/**
 * The English text is the key. A missing translation falls back to English.
 * {name} placeholders are filled from vars.
 */
export function translate(
  lang: Lang,
  text: string,
  vars?: Record<string, string | number>,
) {
  let out = lang === "en" ? text : DICTS[lang]?.[text] || text;
  if (vars)
    for (const [k, v] of Object.entries(vars))
      out = out.split("{" + k + "}").join(String(v));
  return out;
}
export type T = (text: string, vars?: Record<string, string | number>) => string;
export const makeT =
  (lang: Lang): T =>
  (text, vars) =>
    translate(lang, text, vars);

/** N$ with the site's usual spacing, e.g. "N$ 125 000". */
export function formatNad(amount: number) {
  return (
    "N$ " +
    new Intl.NumberFormat("en-NA", {
      minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(amount)
  );
}

/**
 * A N$ price shown in the visitor's currency. Other currencies are marked
 * "≈" because they are converted at today's rate; payment is always in N$.
 */
export function formatPrice(
  amountNad: number,
  currency: Currency,
  rates: Rates,
  lang: Lang,
) {
  if (!(amountNad > 0)) return translate(lang, "Price on request");
  if (currency === "NAD") return formatNad(amountNad);
  const rate = currency === "ZAR" ? 1 : rates[currency];
  if (!rate) return formatNad(amountNad);
  const symbol = CURRENCIES.find((c) => c.code === currency)!.symbol;
  const n = new Intl.NumberFormat("en-NA", { maximumFractionDigits: 0 }).format(
    Math.round(amountNad * rate),
  );
  return (currency === "ZAR" ? "" : "≈ ") + symbol + " " + n;
}
