import Link from "next/link";
import { Header, Footer } from "@/components/site-chrome";
import { HomeHero } from "@/components/home-hero";
import { WatchCard } from "@/components/catalogue";
import { getContent, demoEnabled } from "@/lib/catalogue";
import { newIn } from "@/lib/public-catalogue";
import { brand } from "@/config/brand";
import { getT } from "@/lib/locale-server";
export const dynamic = "force-dynamic";

/** Four numbered promises under the tagline band. Our own wording. */
const PILLARS = [
  [
    "Hand-selected",
    "We only take on watches we are happy to put our name to, and we tell you exactly what you are buying.",
  ],
  [
    "Checked by our watchmaker",
    "Every watch is examined by our preferred watchmaker before it is listed, and serviced if it needs it.",
  ],
  [
    "Certified",
    "Each watch gets a Luxury Time Namibia certificate number that you can check on this site at any time.",
  ],
  [
    "Dealt with personally",
    "You speak to Paulo directly, from the first question to the handover in Windhoek.",
  ],
] as const;

export default async function Home() {
  const [latest, content, t] = await Promise.all([
    newIn(8),
    getContent(),
    getT(),
  ]);
  return (
    <>
      <Header />
      <main className="lt-home">
        <HomeHero
          title={t(content.heroTitle)}
          subtitle={t(content.heroSubtitle)}
        />

        <div className="lt-band" role="presentation">
          <span />
          <p>{t("Hand-selected. Watchmaker-checked. Certified.")}</p>
          <span />
        </div>

        <section className="lt-pillars" aria-label={t("How we work")}>
          {PILLARS.map(([title, copy], i) => (
            <div key={title}>
              <span className="lt-pillar-num">0{i + 1}</span>
              <h3>{t(title)}</h3>
              <p>{t(copy)}</p>
            </div>
          ))}
        </section>

        <section className="lt-arrivals" aria-labelledby="new-in">
          <p className="lt-kicker lt-center">{t("JUST IN")}</p>
          <h2 id="new-in" className="lt-display lt-center">
            {t("New arrivals")}
          </h2>
          {latest.length ? (
            <div className="lt-grid lt-grid-home">
              {latest.map((watch, i) => (
                <WatchCard key={watch.id} watch={watch} index={i} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h3>{t("New watches are on their way.")}</h3>
              <p>
                {t(
                  "Follow {handle} on Instagram to see them first, or tell us what you are looking for.",
                  { handle: brand.instagramHandle },
                )}
              </p>
            </div>
          )}
          <div className="lt-center">
            <Link href="/collection" className="lt-btn lt-btn-line">
              {t("View all watches")}
            </Link>
          </div>
          {demoEnabled() && (
            <p className="demo-caption">
              DESIGN PREVIEW: FICTIONAL WATCHES AND CONCEPT IMAGERY
            </p>
          )}
        </section>

        <section className="lt-story" aria-labelledby="about-paulo">
          <div className="lt-story-image">
            <img
              src="/images/story.webp"
              alt={t("Breitling Chronomat 44 in steel and rose gold, on the wrist")}
              loading="lazy"
            />
          </div>
          <div className="lt-story-copy">
            <p className="lt-kicker">{t("ABOUT US")}</p>
            <h2 id="about-paulo" className="lt-display">
              {t(content.aboutTitle)}
            </h2>
            <p>{t(content.aboutText)}</p>
            <div className="lt-story-links">
              <Link href="/about" className="lt-btn lt-btn-line">
                {t("Our story")}
              </Link>
              <Link href="/source" className="lt-text-link">
                {t("Looking for something specific?")}
              </Link>
            </div>
          </div>
        </section>

        <section className="lt-valuation" aria-labelledby="sell-cta">
          <p className="lt-kicker lt-center">{t("SELL OR TRADE")}</p>
          <h2 id="sell-cta" className="lt-display lt-center">
            {t("Thinking of selling your watch?")}
          </h2>
          <p className="lt-center">
            {t(
              "Send us a few photos and the reference number. We will come back to you with a price. No obligation.",
            )}
          </p>
          <div className="lt-center">
            <Link href="/sell" className="lt-btn lt-btn-dark">
              {t("Get a price for your watch")}
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
