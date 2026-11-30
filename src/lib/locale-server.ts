import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { db, databaseConfigured } from "./db";
import {
  CURRENCY_COOKIE,
  LANG_COOKIE,
  isCurrency,
  isLang,
  makeT,
  type Currency,
  type Lang,
  type Rates,
} from "./i18n";

const DAY = 24 * 60 * 60 * 1000;
const FX_ID = "internal-fx";

/** Fetch today's rates per 1 ZAR (the N$ is pegged 1:1 to the rand). */
async function fetchRates(): Promise<Rates | null> {
  const sources = [
    async () => {
      const r = await fetch(
        "https://api.frankfurter.app/latest?from=ZAR&to=USD,EUR,GBP",
        { signal: AbortSignal.timeout(3000) },
      );
      const j = (await r.json()) as { rates?: Record<string, number> };
      return j.rates;
    },
    async () => {
      const r = await fetch("https://open.er-api.com/v6/latest/ZAR", {
        signal: AbortSignal.timeout(3000),
      });
      const j = (await r.json()) as { rates?: Record<string, number> };
      return j.rates;
    },
  ];
  for (const source of sources) {
    try {
      const rates = await source();
      if (rates?.USD && rates?.EUR && rates?.GBP)
        return {
          ZAR: 1,
          USD: rates.USD,
          EUR: rates.EUR,
          GBP: rates.GBP,
          fetchedAt: new Date().toISOString(),
        };
    } catch {}
  }
  return null;
}

/** Today's rates, refreshed at most once a day and kept in the database. */
export async function getRates(): Promise<Rates> {
  if (!databaseConfigured()) return {};
  let saved: Rates = {};
  try {
    const row = await db.siteContent.findUnique({ where: { id: FX_ID } });
    saved = (row?.content as Rates) || {};
  } catch {
    return {};
  }
  const age = saved.fetchedAt ? Date.now() - Date.parse(saved.fetchedAt) : Infinity;
  if (age < DAY) return saved;
  const fresh = await fetchRates();
  if (!fresh) return saved;
  try {
    await db.siteContent.upsert({
      where: { id: FX_ID },
      create: { id: FX_ID, content: fresh },
      update: { content: fresh },
    });
  } catch {}
  return fresh;
}

export const getLocale = cache(async function getLocale(): Promise<{
  lang: Lang;
  currency: Currency;
  rates: Rates;
}> {
  const jar = await cookies();
  const l = jar.get(LANG_COOKIE)?.value,
    c = jar.get(CURRENCY_COOKIE)?.value;
  const lang: Lang = isLang(l) ? l : "en";
  const currency: Currency = isCurrency(c) ? c : "NAD";
  return { lang, currency, rates: currency === "NAD" ? {} : await getRates() };
});

export async function getT() {
  return makeT((await getLocale()).lang);
}
