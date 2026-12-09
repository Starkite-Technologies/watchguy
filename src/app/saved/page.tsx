import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { ArrowUpRight } from "lucide-react";
import { getT } from "@/lib/locale-server";
import { Header } from "@/components/site-chrome";
import { Footer } from "@/components/site-footer";
import { WatchCard } from "@/components/catalogue";
import { savedWatches } from "@/lib/public-catalogue";
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Saved watches",
  robots: { index: false },
};

export default async function Saved() {
  const jar = await cookies();
  const slugs = decodeURIComponent(jar.get("lt_saved")?.value || "")
    .split(",")
    .filter(Boolean);
  const [watches, t] = await Promise.all([savedWatches(slugs), getT()]);
  return (
    <>
      <Header />
      <main className="lt-page">
        <div className="lt-wrap">
          <nav className="lt-breadcrumb" aria-label={t("Breadcrumb")}>
            <Link href="/">{t("Home")}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{t("Saved watches")}</span>
          </nav>
          <header className="lt-page-head">
            <p className="lt-eyebrow">{t("Your shortlist")}</p>
            <h1>{t("Saved watches")}</h1>
            <p className="lt-lede">
              {t("Tap the heart on any watch to keep it here on this device.")}
            </p>
          </header>
          {watches.length ? (
            <div className="lt-grid">
              {watches.map((w, i) => (
                <WatchCard key={w.id} watch={w} index={i} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h3>{t("Nothing saved yet.")}</h3>
              <Link className="text-link" href="/collection">
                {t("Browse the collection")} <ArrowUpRight size={15} />
              </Link>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
