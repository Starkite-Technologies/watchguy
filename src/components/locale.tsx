"use client";
import { createContext, useContext, useState } from "react";
import { useRouter } from "next/navigation";
import { Globe, Check } from "lucide-react";
import {
  CURRENCIES,
  CURRENCY_COOKIE,
  LANGS,
  LANG_COOKIE,
  formatNad,
  formatPrice,
  makeT,
  type Currency,
  type Lang,
  type Rates,
} from "@/lib/i18n";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";

type Locale = {
  lang: Lang;
  currency: Currency;
  rates: Rates;
  /** Brands with at least one listed watch (footer). */
  brands?: string[];
};
const Ctx = createContext<Locale>({ lang: "en", currency: "NAD", rates: {} });

export function LocaleProvider({
  value,
  children,
}: {
  value: Locale;
  children: React.ReactNode;
}) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useLocale = () => useContext(Ctx);
export function useT() {
  return makeT(useContext(Ctx).lang);
}
/** Formats a N$ amount in the visitor's chosen currency. */
export function usePrice() {
  const { currency, rates, lang } = useContext(Ctx);
  return (amountNad: number) => formatPrice(amountNad, currency, rates, lang);
}
/** True when prices are shown converted from N$. */
export function useConverted() {
  const { currency, rates } = useContext(Ctx);
  return currency !== "NAD" && (currency === "ZAR" || !!rates[currency]);
}
export { formatNad };

const setCookie = (name: string, value: string) => {
  document.cookie =
    name + "=" + value + "; path=/; max-age=31536000; samesite=lax";
};

/** The language and currency button, with a small chooser. */
export function LocaleSwitcher({ className = "" }: { className?: string }) {
  const { lang, currency } = useLocale();
  const t = useT();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const short = LANGS.find((l) => l.code === lang)?.short || "EN";
  const symbol = CURRENCIES.find((c) => c.code === currency)?.symbol || "N$";
  const choose = (name: string, value: string) => {
    setCookie(name, value);
    if (name === LANG_COOKIE)
      document.documentElement.lang =
        LANGS.find((l) => l.code === value)?.locale || "en-NA";
    router.refresh();
  };
  return (
    <>
      <button
        type="button"
        className={"locale-button " + className}
        onClick={() => setOpen(true)}
        aria-label={t("Language and currency")}
      >
        <Globe size={17} aria-hidden="true" />
        <span>
          {short} · {symbol}
        </span>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="locale-dialog">
          <DialogTitle className="locale-title">
            {t("Language and currency")}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {t("Choose the language and the currency for prices.")}
          </DialogDescription>
          <div className="locale-grid">
            <fieldset>
              <legend>{t("Language")}</legend>
              {LANGS.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  lang={l.locale}
                  aria-pressed={l.code === lang}
                  onClick={() => choose(LANG_COOKIE, l.code)}
                >
                  {l.label}
                  {l.code === lang && <Check size={15} aria-hidden="true" />}
                </button>
              ))}
            </fieldset>
            <fieldset>
              <legend>{t("Currency")}</legend>
              {CURRENCIES.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  aria-pressed={c.code === currency}
                  onClick={() => choose(CURRENCY_COOKIE, c.code)}
                >
                  <span className="locale-symbol">{c.symbol}</span>
                  {t(c.label)}
                  {c.code === currency && <Check size={15} aria-hidden="true" />}
                </button>
              ))}
            </fieldset>
          </div>
          <p className="locale-note">
            {t(
              "Prices are set and paid in Namibian dollars (N$). Other currencies are approximate, converted at today’s exchange rate.",
            )}
          </p>
          <button
            type="button"
            className="button button-dark locale-done"
            onClick={() => setOpen(false)}
          >
            {t("Done")}
          </button>
        </DialogContent>
      </Dialog>
    </>
  );
}
