import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ArrowRight } from "lucide-react";
import { getWatch } from "@/lib/catalogue";
import { relatedWatches } from "@/lib/public-catalogue";
import { Header } from "@/components/site-chrome";
import { Footer } from "@/components/site-footer";
import { WatchDetail } from "@/components/watch-detail";
import { WatchCard } from "@/components/catalogue";
import { brand as store } from "@/config/brand";
import {
  breadcrumbJsonLd,
  jsonLd,
  productJsonLd,
  seoDescription,
  seoTitle,
  watchName,
  writeUpFor,
  writeUpSections,
} from "@/lib/seo";
import { brandPath } from "@/lib/brands";
import { getSettings } from "@/lib/settings";
import { photoAlt } from "@/lib/photos";
import { getT } from "@/lib/locale-server";
import type { T } from "@/lib/i18n";
export const dynamic = "force-dynamic";

const ctx = { siteName: store.name, location: store.location };
const load = cache(async (slug: string) => getWatch(slug));
type Params = Promise<{ slug: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const watch = await load(slug);
  if (!watch) return { title: "Watch not available", robots: { index: false } };
  const title = seoTitle(watch);
  const description = seoDescription(watch, ctx);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/watches/" + watch.slug },
    robots: watch.demo ? { index: false, follow: false } : undefined,
    openGraph: {
      type: "website",
      title: watchName(watch),
      description,
      url: "/watches/" + watch.slug,
      images: watch.images.slice(0, 1).map((url) => ({
        url,
        alt: photoAlt(watch, 0),
      })),
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

function Specs({
  watch,
  t,
}: {
  watch: NonNullable<Awaited<ReturnType<typeof load>>>;
  t: T;
}) {
  const groups: [string, [string, string | number | null | undefined][]][] = [
    [
      "Case",
      [
        ["Size", watch.diameter],
        ["Material", watch.caseMaterial],
        ["Bezel", watch.bezel],
        ["Glass", watch.crystal],
        ["Caseback", watch.caseback],
      ],
    ],
    ["Dial", [["Dial", watch.dial]]],
    [
      "Movement",
      [
        ["Type", watch.movement],
        ["Calibre", watch.calibre],
        ["Power reserve", watch.powerReserve],
      ],
    ],
    ["Bracelet or strap", [["Bracelet or strap", watch.bracelet]]],
    ["Water resistance", [["Water resistance", watch.waterResistance]]],
    [
      "This watch",
      [
        ["Brand", watch.brand],
        ["Model", watch.model],
        ["Reference", watch.reference],
        ["Year", watch.year],
        ["Condition", t(watch.condition)],
        ["Box", watch.box ? t("Included") : t("Not included")],
        ["Papers", watch.papers ? t("Included") : t("Not included")],
        ["Certificate", watch.certificateNumber],
      ],
    ],
  ];
  return (
    <table className="lt-spec-table">
      {groups
        .map(([title, rows]) => [title, rows.filter(([, v]) => v)] as const)
        .filter(([, rows]) => rows.length)
        .map(([title, rows]) => (
          <tbody key={title}>
            <tr>
              <th colSpan={2} scope="rowgroup">
                {t(title)}
              </th>
            </tr>
            {rows.map(([label, value]) => (
              <tr key={title + label}>
                <th scope="row">{t(label)}</th>
                <td>{value}</td>
              </tr>
            ))}
          </tbody>
        ))}
    </table>
  );
}

export default async function Page({ params }: { params: Params }) {
  const { slug } = await params;
  const watch = await load(slug);
  if (!watch) notFound();
  const [related, settings, t] = await Promise.all([
    relatedWatches(watch.brand, watch.id),
    getSettings(),
    getT(),
  ]);
  const origin = process.env.APP_ORIGIN || "";
  const url = origin + "/watches/" + watch.slug;
  const brandUrl = brandPath(watch.brand);
  const sections = writeUpSections(writeUpFor(watch, ctx));
  return (
    <>
      <Header />
      <main className="lt-page">
        <div className="lt-wrap">
          <nav className="lt-breadcrumb" aria-label={t("Breadcrumb")}>
            <Link href="/collection">{t("All watches")}</Link>
            <span aria-hidden="true">/</span>
            <Link href={brandUrl}>{watch.brand}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{watch.model}</span>
          </nav>
          <WatchDetail
            watch={watch}
            demo={!!watch.demo}
            reservationHours={settings.reservationHours}
            warrantyText={settings.warrantyText}
          />

          <div className="lt-detail-body">
            <section className="lt-section" aria-labelledby="specification">
              <h2 id="specification">{t("Specification")}</h2>
              <Specs watch={watch} t={t} />
            </section>
            <section className="lt-section" aria-labelledby="description">
              <h2 id="description">{t("About this watch")}</h2>
              {watch.paulosNote && (
                <blockquote className="lt-paulo-note">
                  <p>{watch.paulosNote}</p>
                  <cite>Paulo, {store.name}</cite>
                </blockquote>
              )}
              <div className="lt-prose">
                {sections.map((section, i) => (
                  <div key={i}>
                    {section.heading && (
                      <h3 className="lt-subhead">{section.heading}</h3>
                    )}
                    {section.paragraphs.map((p, j) => (
                      <p key={j}>{p}</p>
                    ))}
                  </div>
                ))}
              </div>
              {watch.description && (
                <>
                  <h3 className="lt-subhead">{t("From the listing")}</h3>
                  <p className="lt-prose">{watch.description}</p>
                </>
              )}
              {watch.defects && (
                <div className="lt-condition">
                  <h3>{t("Condition notes")}</h3>
                  <p>{watch.defects}</p>
                </div>
              )}
            </section>
          </div>

          {related.length > 0 && (
            <section
              className="lt-section lt-related"
              aria-labelledby="related"
            >
              <div className="lt-section-head">
                <h2 id="related">{t("More from {brand}", { brand: watch.brand })}</h2>
                <Link className="lt-link" href={brandUrl}>
                  {t("See all {brand}", { brand: watch.brand })}{" "}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
              <div className="lt-grid lt-grid-compact">
                {related.map((w, i) => (
                  <WatchCard key={w.id} watch={w} index={i + 4} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd([
            productJsonLd(watch, url, ctx),
            breadcrumbJsonLd([
              { name: "All watches", url: origin + "/collection" },
              { name: watch.brand, url: origin + brandUrl },
              { name: watch.model, url },
            ]),
          ]),
        }}
      />
      <Footer />
    </>
  );
}
