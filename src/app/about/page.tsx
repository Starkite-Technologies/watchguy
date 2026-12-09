import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Header, SectionLabel, SellBanner } from "@/components/site-chrome";
import { Footer } from "@/components/site-footer";
import { getContent } from "@/lib/catalogue";
import { brand } from "@/config/brand";
import { getT } from "@/lib/locale-server";
export const dynamic = "force-dynamic";
export const metadata = { title: "Our Story" };
export default async function About() {
  const [c, t] = await Promise.all([getContent(), getT()]);
  return (
    <>
      <Header />
      <main className="page-main">
        <section className="section-wrap about-intro">
          <SectionLabel>{t("OUR PERSPECTIVE")}</SectionLabel>
          <h1>{t(c.aboutTitle)}</h1>
          <div className="about-grid">
            <p className="large-copy">
              {t("A watch keeps time.")}
              <br />
              <em>{t("You give it meaning.")}</em>
            </p>
            <div>
              <p>{t(c.aboutText)}</p>
              <p>
                {t(
                  "A first milestone. An everyday ritual. Something worth passing on. We believe finding a timepiece should be as personal as wearing it.",
                )}
              </p>
              <Link href="/collection" className="text-link">
                {t("Discover the collection")} <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </section>
        <section className="about-art">
          <img
            src={brand.heroImage}
            alt={t("Breitling Navitimer 01 chronograph")}
          />
          <img
            className="about-art-second"
            src="/images/story.webp"
            alt={t("Breitling Chronomat 44 in steel and rose gold, on the wrist")}
            loading="lazy"
          />
          <span>{t("THE BEAUTY IS IN THE DETAILS.")}</span>
        </section>
        <SellBanner />
      </main>
      <Footer />
    </>
  );
}
