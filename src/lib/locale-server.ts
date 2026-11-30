import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { getCloudflareContext } from "@opennextjs/cloudflare";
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

async function refreshRates(): Promise<Rates | null> {
  const fresh = await fetchRates();
  if (!fresh) return null;
  try {
    await db.siteContent.upsert({
      where: { id: FX_ID },
      create: { id: FX_ID, content: fresh },
      update: { content: fresh },
    });
  } catch {}
  return fresh;
}

/** Run work after the response is sent, when the platform allows it. */
function later(work: Promise<unknown>) {
  try {
    getCloudflareContext().ctx.waitUntil(work);
    return true;
  } catch {
    return false;
  }
}

/**
 * Today's rates, kept in the database. A visitor never waits for the rates
 * service: stale or missing rates are refreshed in the background, and until
 * then prices show in N$ (or at yesterday's rate).
 */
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
  if (later(refreshRates())) return saved;
  return (await refreshRates()) || saved;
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
