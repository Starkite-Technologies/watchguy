"use client";
import Link from "next/link";
import { brandPath } from "@/lib/brands";
import { ThemeToggle } from "./theme-toggle";
import { SavedLink } from "./save-watch";
import { LocaleSwitcher, useT } from "./locale";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Menu,
  Search,
  MessageCircle,
  House,
} from "lucide-react";
import { brand } from "@/config/brand";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "./ui/dialog";
/**
 * Brand lockup from the Luxury Time asset pack. `dark` means the logo sits on a
 * light surface (green artwork); otherwise it sits on green/dark (cream
 * artwork). Both images are rendered and CSS picks one, so dark mode always
 * gets the cream version without a flash.
 */
export function Logo({
  dark = false,
  stacked = false,
}: {
  dark?: boolean;
  stacked?: boolean;
}) {
  const kind = stacked ? "stacked" : "horizontal";
  return (
    <Link
      href="/"
      className={
        "wordmark brand-logo " + kind + " " + (dark ? "on-light" : "on-dark")
      }
      aria-label={brand.name + " home"}
    >
      <img
        className="logo-green"
        src={"/brand/lt-lockup-" + kind + "-green.svg"}
        alt={brand.name}
      />
      <img
        className="logo-cream"
        src={"/brand/lt-lockup-" + kind + "-cream.svg"}
        alt=""
        aria-hidden="true"
      />
    </Link>
  );
}
/** Main navigation, in this order everywhere. */
/** The short top bar: shop, source, sell, contact, about. */
export const TOP_NAV = [
  ["/collection", "Shop"],
  ["/source", "Source a watch"],
  ["/sell", "Sell"],
  ["/contact", "Contact us"],
  ["/about", "About"],
] as const;

export const NAV = [
  ["/collection", "Browse collection"],
  ["/sell", "Sell your watch"],
  ["/source", "Source a watch"],
  ["/authenticate", "How we authenticate"],
  ["/about", "Our story"],
  ["/contact", "Contact us"],
] as const;

export function Header() {
  const path = usePathname(),
    [scrolled, setScrolled] = useState(false),
    [open, setOpen] = useState(false);
  const t = useT();
  useEffect(() => {
    // On the homepage the header stays transparent over the hero photo.
    const update = () => {
      const hero = path === "/" ? document.getElementById("hero") : null;
      setScrolled(window.scrollY > (hero ? hero.offsetHeight - 90 : 20));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [path]);
  useEffect(() => setOpen(false), [path]);
  const light = path !== "/" || scrolled;
  return (
    <>
      <header className={"site-header " + (light ? "light" : "")}>
        <Logo dark={light} />
        <nav className="desktop-nav" aria-label="Main navigation">
          {TOP_NAV.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              aria-current={path.startsWith(href) ? "page" : undefined}
            >
              {t(label)}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <LocaleSwitcher />
          <Link href="/collection?focus=search" aria-label={t("Search watches")}>
            <Search size={18} />
          </Link>
          <SavedLink />
          <button
            className="mobile-menu-button"
            onClick={() => setOpen(true)}
            aria-label={t("Open navigation")}
          >
            <Menu size={22} />
          </button>
        </div>
      </header>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="mobile-menu-dialog">
          <DialogTitle className="sr-only">{t("Navigation")}</DialogTitle>
          <DialogDescription className="sr-only">
            {t("Explore the boutique")}
          </DialogDescription>
          <Logo dark />
          <nav aria-label="Mobile navigation">
            <DialogClose asChild>
              <Link href="/" className="menu-home">
                <House size={16} aria-hidden="true" />
                {t("Home")}
              </Link>
            </DialogClose>
            <DialogClose asChild>
              <Link href="/collection?sort=newest" className="menu-new">
                {t("New arrivals")}
              </Link>
            </DialogClose>
            {NAV.map(([href, label], i) => (
              <DialogClose asChild key={href}>
                <Link href={href}>
                  <span>0{i + 1}</span>
                  {t(label)}
                  <ArrowUpRight size={23} />
                </Link>
              </DialogClose>
            ))}
          </nav>
          <div className="menu-prefs">
            <LocaleSwitcher className="in-menu" />
            <ThemeToggle />
          </div>
          <span className="eyebrow">{t(brand.address)}</span>
          {/* Beside the menu panel: the homepage watch, like TAG Heuer's menu.
              Clicking it goes to the homepage. */}
          <DialogClose asChild>
            <Link href="/" className="menu-visual" aria-label={t("Go to the homepage")}>
              <img src={brand.heroImage} alt="" />
              <span>
                {t("Fine watches, honestly described.")}
                <small>{t("Browse the collection")}</small>
              </span>
            </Link>
          </DialogClose>
        </DialogContent>
      </Dialog>
    </>
  );
}
export function FooterView({ brands = [] }: { brands?: string[] }) {
  const t = useT();
  const whatsapp = brand.whatsapp.replace(/\D/g, "");
  return (
    <footer className="site-footer">
      <div className="footer-intro">
        <div>
          <span className="eyebrow">{t("A PERSONAL CONNECTION")}</span>
          <h2>
            {t("Good things begin")}
            <br />
            {t("with a")} <em>{t("conversation.")}</em>
          </h2>
        </div>
        <Link
          href={whatsapp ? "https://wa.me/" + whatsapp : "/contact"}
          className="footer-chat"
        >
          {whatsapp ? <MessageCircle size={20} /> : null}
          <span>{whatsapp ? t("Chat on WhatsApp") : t("Let’s talk time")}</span>
          <ArrowUpRight size={25} />
        </Link>
      </div>
      <div className="footer-main">
        <div>
          <Logo stacked />
          <p>
            {t(brand.tagline)}
            <br />
            {t(brand.address)}
          </p>
          <p className="footer-contact">
            <a href={"mailto:" + brand.email}>{brand.email}</a>
            <br />
            <a href={"tel:" + brand.phone.replace(/\s/g, "")}>{brand.phone}</a>
          </p>
        </div>
        <div className="footer-links">
          <span>{t("EXPLORE")}</span>
          <Link href="/">{t("Home")}</Link>
          {NAV.map(([href, label]) => (
            <Link key={href} href={href}>
              {t(label)}
            </Link>
          ))}
          <Link href="/authenticate#verify">{t("Verify a certificate")}</Link>
        </div>
        <div className="footer-links">
          <span>{t("FOLLOW US")}</span>
          <a href={brand.instagram} target="_blank" rel="noopener noreferrer">
            Instagram{" "}
            <span className="footer-handle">{brand.instagramHandle}</span>{" "}
            <ArrowUpRight size={12} />
          </a>
          <a href={brand.facebook} target="_blank" rel="noopener noreferrer">
            Facebook <ArrowUpRight size={12} />
          </a>
          <p>
            {t("Considered timepieces.")}
            <br />
            {t("Personal connections.")}
          </p>
        </div>
      </div>
      {brands.length > 0 && (
        <nav className="footer-brands" aria-labelledby="footer-brands-title">
          <span id="footer-brands-title">{t("BRANDS IN STOCK")}</span>
          <div>
            {brands.map((b) => (
              <Link key={b} href={brandPath(b)}>
                {b}
              </Link>
            ))}
          </div>
        </nav>
      )}
      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} {brand.name}
        </span>
        <div>
          <Link href="/buyer-terms">{t("Buyer terms")}</Link>
          <Link href="/privacy">{t("Privacy policy")}</Link>
          <Link href="/terms">{t("Terms & conditions")}</Link>
          <a
            href="https://www.starkitetechnologies.com/"
            target="_blank"
            rel="noopener"
            className="footer-credit"
          >
            {t("Designed by Starkite Technologies")}
          </a>
        </div>
      </div>
    </footer>
  );
}
export function SectionLabel({
  children,
  index,
}: {
  children: React.ReactNode;
  index?: string;
}) {
  return (
    <div className="section-label">
      <span className="label-line" />
      {children}
      {index && <span className="section-index">{index}</span>}
    </div>
  );
}
const SELL_STEPS = [
  [
    "Send us the details",
    "Photos, the reference number and whether you have the box and papers. Use the form or WhatsApp.",
  ],
  [
    "We take a look",
    "We check the photos and details and come back to you with a price.",
  ],
  [
    "Choose how to sell",
    "Sell it to us, trade it in against a watch from our stock, or have us list it for you.",
  ],
  [
    "Inspection and handover",
    "We inspect the watch in Windhoek before anything is final.",
  ],
];

/** "Selling a watch?" with the four steps. Used on the homepage and About. */
export function SellBanner() {
  const t = useT();
  return (
    <section className="sell-banner section-wrap" aria-labelledby="sell">
      <div>
        <SectionLabel>{t("SELL OR TRADE")}</SectionLabel>
        <h2 id="sell">
          {t("Selling a watch?")}
          <br />
          <em>{t("Four simple steps.")}</em>
        </h2>
        <p>
          {t(
            "Send us photos and the reference number and we will come back to you with a price.",
          )}
        </p>
        <Link className="button button-dark" href="/sell">
          {t("Sell or trade your watch")} <ArrowUpRight size={17} />
        </Link>
      </div>
      <ol className="sell-steps">
        {SELL_STEPS.map(([title, copy], i) => (
          <li key={title}>
            <span>0{i + 1}</span>
            <div>
              <h3>{t(title)}</h3>
              <p>{t(copy)}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
