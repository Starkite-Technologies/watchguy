import type { Metadata } from "next";
import Link from "next/link";
import { getT } from "@/lib/locale-server";
import { Header } from "@/components/site-chrome";
import { Footer } from "@/components/site-footer";
import { Catalogue } from "@/components/catalogue";
import { publicPage } from "@/lib/public-catalogue";
import { brand as store } from "@/config/brand";
import { breadcrumbJsonLd, jsonLd } from "@/lib/seo";
import { brandPath } from "@/lib/brands";
export const dynamic = "force-dynamic";

type Params = Promise<{ brand?: string; search?: string; focus?: string }>;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Params;
}): Promise<Metadata> {
  const { brand } = await searchParams;
  const name = brand?.slice(0, 80);
  const title = name
    ? `Pre-owned ${name} watches for sale in Namibia`
    : "Pre-owned luxury watches for sale in Namibia";
  return {
    title,
    description: name
      ? `Browse pre-owned ${name} watches at ${store.name} in Windhoek. Photos, condition, box and papers, and prices in N$.`
      : `Browse every pre-owned luxury watch at ${store.name}: Rolex, Omega, Tudor, TAG Heuer and more, with photos, condition and prices in N$.`,
    // Brand filters point search engines at the brand page (/rolex).
    alternates: { canonical: name ? brandPath(name) : "/collection" },
  };
}

export default async function Collection({
  searchParams,
}: {
  searchParams: Params;
}) {
  const params = await searchParams;
  const brand = params.brand?.slice(0, 80) || "";
  const [initial, t] = await Promise.all([
    publicPage({
      brand: brand || "All brands",
      search: params.search?.slice(0, 120) || "",
    }),
    getT(),
  ]);
  const origin = process.env.APP_ORIGIN || "";
  return (
    <>
      <Header />
      <main className="lt-page">
        <div className="lt-wrap">
          <nav className="lt-breadcrumb" aria-label={t("Breadcrumb")}>
            <Link href="/">{t("Home")}</Link>
            <span aria-hidden="true">/</span>
            {brand ? (
              <>
                <Link href="/collection">{t("All watches")}</Link>
                <span aria-hidden="true">/</span>
                <span aria-current="page">{brand}</span>
              </>
            ) : (
              <span aria-current="page">{t("All watches")}</span>
            )}
          </nav>
          <header className="lt-page-head">
            <p className="lt-eyebrow">{t("Browse the collection")}</p>
            <h1>
              {brand ? t("{brand} watches", { brand }) : t("All watches")}
            </h1>
            <p className="lt-lede">
              {t(
                "Pre-owned luxury watches for sale in Namibia. Every listing shows real photos, the condition grade, what comes in the box and the price in N$.",
              )}
            </p>
          </header>
          <Catalogue
            watches={initial.watches}
            initialTotal={initial.total}
            allBrands={initial.brands}
            brandCounts={initial.brandCounts}
            remote
            initialBrand={brand || "All brands"}
            initialSearch={params.search || ""}
            focusSearch={params.focus === "search"}
          />
        </div>
      </main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            breadcrumbJsonLd([
              { name: "Home", url: origin + "/" },
              { name: "All watches", url: origin + "/collection" },
              ...(brand ? [{ name: brand, url: origin + brandPath(brand) }] : []),
            ]),
          ),
        }}
      />
      <Footer />
    </>
  );
}
