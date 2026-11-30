import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  Search,
  Wrench,
  FileCheck,
  Instagram,
} from "lucide-react";
import {
  Header,
  Footer,
  SectionLabel,
  SellBanner,
} from "@/components/site-chrome";
import { HomeHero } from "@/components/home-hero";
import { WatchCard } from "@/components/catalogue";
import { getContent, demoEnabled } from "@/lib/catalogue";
import { newIn, publicPage } from "@/lib/public-catalogue";
import { brandPath } from "@/lib/brands";
import { brand } from "@/config/brand";
export const dynamic = "force-dynamic";

const AUTH_STEPS = [
  [BadgeCheck, "Hand-selected", "We only take on watches we are happy to put our name to."],
  [Search, "Checked by our watchmaker", "Every watch is examined by our preferred watchmaker before it is listed."],
  [Wrench, "Serviced where required", "If a watch needs work, it is done before it goes on sale."],
  [FileCheck, "Certified", "Each watch gets a Luxury Time Namibia certificate number you can check on this site."],
] as const;

export default async function Home() {
  const [latest, content, catalogue] = await Promise.all([
    newIn(8),
    getContent(),
    publicPage({}, 1, 1),
  ]);
  return (
    <>
      <Header />
      <main>
        <HomeHero title={content.heroTitle} subtitle={content.heroSubtitle} />

        <section className="section-wrap home-block" aria-labelledby="new-in">
          <div className="section-heading">
            <div>
              <SectionLabel>NEW IN</SectionLabel>
              <h2 id="new-in">Latest arrivals</h2>
            </div>
            <Link href="/collection" className="text-link">
              Browse all watches <ArrowUpRight size={17} />
            </Link>
          </div>
          {latest.length ? (
            <div className="lt-grid">
              {latest.map((watch, i) => (
                <WatchCard key={watch.id} watch={watch} index={i} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h3>New watches are on their way.</h3>
              <p>
                Follow {brand.instagramHandle} on Instagram to see them first,
                or tell us what you are looking for.
              </p>
              <Link className="text-link" href="/source">
                Source a watch <ArrowUpRight size={15} />
              </Link>
            </div>
          )}
          {demoEnabled() && (
            <p className="demo-caption">
              DESIGN PREVIEW: FICTIONAL WATCHES AND CONCEPT IMAGERY
            </p>
          )}
        </section>

        {catalogue.brandCounts.length > 0 && (
          <section
            className="section-wrap home-block"
            aria-labelledby="shop-by-brand"
          >
            <div className="section-heading">
              <div>
                <SectionLabel>SHOP BY BRAND</SectionLabel>
                <h2 id="shop-by-brand">Find your brand</h2>
              </div>
            </div>
            <ul className="home-brands">
              {catalogue.brandCounts.map((b) => (
                <li key={b.brand}>
                  <Link href={brandPath(b.brand)}>
                    <span>{b.brand}</span>
                    <small>
                      {b.count} {b.count === 1 ? "watch" : "watches"}
                    </small>
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/collection">
                  <span>All brands</span>
                  <small>
                    {catalogue.total} {catalogue.total === 1 ? "watch" : "watches"}
                  </small>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </li>
            </ul>
          </section>
        )}

        <SellBanner />

        <section className="home-auth dark-section" aria-labelledby="authenticate">
          <div className="section-wrap">
            <div className="section-heading">
              <div>
                <SectionLabel>HOW WE AUTHENTICATE</SectionLabel>
                <h2 id="authenticate">
                  Inspected and certified
                  <br />
                  <em>before it is listed.</em>
                </h2>
              </div>
              <Link href="/authenticate#verify" className="text-link">
                Verify a certificate <ArrowUpRight size={17} />
              </Link>
            </div>
            <ul className="home-auth-steps">
              {AUTH_STEPS.map(([Icon, title, copy]) => (
                <li key={title}>
                  <Icon size={22} aria-hidden="true" />
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </li>
              ))}
            </ul>
            <Link href="/authenticate" className="text-link">
              How we authenticate <ArrowUpRight size={15} />
            </Link>
          </div>
        </section>

        <section className="section-wrap home-source" aria-labelledby="source">
          <div>
            <SectionLabel>SOURCE A WATCH</SectionLabel>
            <h2 id="source">Looking for something specific?</h2>
            <p>
              Tell us the brand, model and your budget. We will look for it
              and let you know when we find one.
            </p>
          </div>
          <Link className="button button-dark" href="/source">
            Ask us to find it <ArrowUpRight size={17} />
          </Link>
        </section>

        <section className="story-section" aria-labelledby="about-paulo">
          <div className="story-image">
            <img
              src="/images/story.webp"
              alt="Breitling Chronomat 44 in steel and rose gold, on the wrist"
              loading="lazy"
            />
          </div>
          <div className="story-copy">
            <SectionLabel>ABOUT US</SectionLabel>
            <h2 id="about-paulo">{content.aboutTitle}</h2>
            <p>{content.aboutText}</p>
            <Link href="/about" className="text-link">
              Our story <ArrowUpRight size={17} />
            </Link>
          </div>
        </section>

        <section className="section-wrap home-instagram" aria-labelledby="instagram">
          <Instagram size={28} aria-hidden="true" />
          <h2 id="instagram">Follow {brand.instagramHandle}</h2>
          <p>
            New arrivals, wrist shots and watches before they reach the
            website.
          </p>
          <a
            className="button button-outline"
            href={brand.instagram}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open Instagram <ArrowUpRight size={16} />
          </a>
        </section>
      </main>
      <Footer />
    </>
  );
}
