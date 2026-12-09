import Link from "next/link";
import { getT } from "@/lib/locale-server";

/** The watch shown in the framed panel beside the headline. */
const HERO_PHOTO = "/images/stock/breitling-chronomat-44-cb0110-1.webp";
const HERO_LINK = "/watches/breitling-chronomat-44-cb0110";

/**
 * Split opening: kicker, large serif headline, one line of copy and two
 * buttons on the left; one of our watches in a framed panel on the right.
 * The headline and line of copy come from admin (Homepage content).
 */
export async function HomeHero({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  const t = await getT();
  return (
    <section className="lt-hero" id="hero">
      <div className="lt-hero-copy">
        <p className="lt-kicker">{t("Pre-owned, inspected and certified")}</p>
        <h1>{title}</h1>
        <p className="lt-hero-sub">{subtitle}</p>
        <div className="lt-hero-buttons">
          <Link href="/collection?sort=newest" className="lt-btn lt-btn-dark">
            {t("See new arrivals")}
          </Link>
          <Link href="/sell" className="lt-btn lt-btn-line">
            {t("Sell your watch")}
          </Link>
        </div>
      </div>
      <Link href={HERO_LINK} className="lt-hero-frame">
        <img
          src={HERO_PHOTO}
          alt={t("Breitling Chronomat 44 in steel and rose gold, on a wooden stand")}
          fetchPriority="high"
        />
      </Link>
    </section>
  );
}
