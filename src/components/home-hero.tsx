import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { brand } from "@/config/brand";
import { getT } from "@/lib/locale-server";

/**
 * Short, photo-led opening: our watches first, then two buttons. The headline
 * comes from admin (Homepage content). The part after the first full stop is
 * shown on its own line in italics.
 */
export async function HomeHero({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  const t = await getT();
  const cut = title.indexOf(". ");
  const [first, second] =
    cut > 0 ? [title.slice(0, cut + 1), title.slice(cut + 2)] : [title, ""];
  return (
    <section className="home-hero" id="hero">
      <img
        className="home-hero-image"
        src={brand.heroImage}
        alt={t("Breitling Navitimer 01 chronograph from Luxury Time Namibia")}
        fetchPriority="high"
      />
      <div className="home-hero-copy">
        <p className="home-hero-kicker">
          {t("Pre-owned luxury watches")} · {t(brand.address)}
        </p>
        <h1>
          {first}
          {second && (
            <>
              <br />
              <em>{second}</em>
            </>
          )}
        </h1>
        <p className="home-hero-sub">{subtitle}</p>
        <div className="hero-buttons">
          <Link
            href="/collection?sort=newest"
            className="button button-ivory"
          >
            {t("See new arrivals")} <ArrowUpRight size={18} />
          </Link>
          <Link href="/collection" className="hero-secondary hero-browse">
            {t("Browse the collection")} <ArrowUpRight size={15} />
          </Link>
          <Link href="/sell" className="hero-secondary">
            {t("Sell or trade your watch")} <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}
