import type { Metadata } from "next";
import Link from "next/link";
import { getT } from "@/lib/locale-server";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Header } from "@/components/site-chrome";
import { Footer } from "@/components/site-footer";
import { Catalogue } from "@/components/catalogue";
import { allListedBrands, publicPage } from "@/lib/public-catalogue";
import { brandSlug, RESERVED_PATHS } from "@/lib/brands";
import { breadcrumbJsonLd, jsonLd } from "@/lib/seo";
import { brand as store } from "@/config/brand";
export const dynamic = "force-dynamic";

type Params = Promise<{ brand: string }>;

/** Match /rolex to "Rolex". Unknown slugs are a 404. */
const findBrand = cache(async (slug: string) => {
  if (RESERVED_PATHS.has(slug) || !/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  const brands = await allListedBrands();
  return brands.find((b) => brandSlug(b) === slug) || null;
});

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const name = await findBrand((await params).brand);
  if (!name) return { title: "Page not found", robots: { index: false } };
  return {
    title: { absolute: `Pre-owned ${name} watches | ${store.name}` },
    description: `Pre-owned ${name} watches for sale in Namibia. Each watch is inspected and certified by ${store.name}, with real photos, box and papers noted and prices in N$.`,
    alternates: { canonical: "/" + brandSlug(name) },
  };
}

export default async function BrandPage({ params }: { params: Params }) {
  const slug = (await params).brand;
  const name = await findBrand(slug);
  if (!name) notFound();
  const [initial, t] = await Promise.all([
    publicPage({ brand: name }),
    getT(),
  ]);
  const origin = process.env.APP_ORIGIN || "";
  return (
    <>
      <Header />
      <main className="lt-page">
        <div className="lt-wrap">
          <nav className="lt-breadcrumb" aria-label={t("Breadcrumb")}>
            <Link href="/collection">{t("All watches")}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{name}</span>
          </nav>
          <header className="lt-page-head">
            <p className="lt-eyebrow">{t("Shop by brand")}</p>
            <h1>{t("Pre-owned {brand} watches", { brand: name })}</h1>
            <p className="lt-lede">
              {t(
                "{brand} watches for sale in Namibia. Every watch is inspected and certified by {store} before it is listed, with real photos, the condition grade, box and papers noted and the price in N$. Reserve online and pay by bank transfer, or ask us on WhatsApp.",
                { brand: name, store: store.name },
              )}
            </p>
          </header>
          <Catalogue
            watches={initial.watches}
            initialTotal={initial.total}
            allBrands={initial.brands}
            brandCounts={initial.brandCounts}
            remote
            initialBrand={name}
          />
        </div>
      </main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            breadcrumbJsonLd([
              { name: "All watches", url: origin + "/collection" },
              { name, url: origin + "/" + slug },
            ]),
          ),
        }}
      />
      <Footer />
    </>
  );
}
