"use client";
import Link from "next/link";
import { ThemeToggle } from "./theme-toggle";
import { LocaleSwitcher, useLocale, useT } from "./locale";
import { brandPath } from "@/lib/brands";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Menu,
  Search,
  MessageCircle,
  House,
  Sparkles,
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
export const NAV = [
  ["/collection", "Browse collection"],
  ["/sell", "Sell your watch"],
  ["/source", "Source a watch"],
  ["/authenticate", "How we authenticate"],
  ["/about", "Our story"],
  ["/contact", "Contact us"],
] as const;

/** Short labels for the desktop bar (the menu keeps the full NAV). */
export const BAR_NAV = [
  ["/collection", "Shop"],
  ["/source", "Source a watch"],
  ["/sell", "Sell"],
  ["/contact", "Contact us"],
  ["/about", "About"],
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
  return (
    <>
      <header className={"site-header solid" + (scrolled ? " scrolled" : "")}>
        <Logo />
        <nav className="desktop-nav bar-nav" aria-label="Main navigation">
          {BAR_NAV.map(([href, label]) => (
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
          <Link
            href="/"
            className="header-home"
            aria-label={t("Home")}
            aria-current={path === "/" ? "page" : undefined}
          >
            <House size={18} />
          </Link>
          <LocaleSwitcher />
          <ThemeToggle />
          <Link href="/collection?focus=search" aria-label={t("Search watches")}>
            <Search size={18} />
          </Link>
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
                <Sparkles size={16} aria-hidden="true" />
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
export function Footer() {
  const t = useT();
  const { brands = [] } = useLocale();
  const whatsapp = brand.whatsapp.replace(/\D/g, "");
  return (
    <footer className="site-footer lt-footer">
      <div className="lt-footer-grid">
        <div className="lt-footer-brand">
          <Logo stacked />
          <p>
            {t(
              "Pre-owned luxury watches, checked by our watchmaker and certified in Windhoek, Namibia.",
            )}
          </p>
        </div>
        <div>
          <span className="lt-footer-head">{t("VISIT US")}</span>
          <p>{t(brand.address)}</p>
          <p className="lt-footer-muted">{t("Viewings by appointment only.")}</p>
        </div>
        <div>
          <span className="lt-footer-head">{t("TALK TO US")}</span>
          <a href={"tel:" + brand.phone.replace(/\s/g, "")}>{brand.phone}</a>
          {whatsapp && (
            <a href={"https://wa.me/" + whatsapp} target="_blank" rel="noopener noreferrer">
              WhatsApp {brand.phone}
            </a>
          )}
          <a href={"mailto:" + brand.email}>{brand.email}</a>
        </div>
        <div>
          <span className="lt-footer-head">{t("POLICIES")}</span>
          <Link href="/authenticate">{t("How we authenticate")}</Link>
          <Link href="/authenticate#verify">{t("Verify a certificate")}</Link>
          <Link href="/buyer-terms">{t("Buyer terms")}</Link>
          <Link href="/privacy">{t("Privacy policy")}</Link>
          <Link href="/terms">{t("Terms & conditions")}</Link>
        </div>
      </div>
      <div className="lt-footer-row">
        <Link href="/sell">{t("Sell your watch")}</Link>
        <Link href="/source">{t("Source a watch")}</Link>
        <a href={brand.instagram} target="_blank" rel="noopener noreferrer">
          Instagram <span className="footer-handle">{brand.instagramHandle}</span>
        </a>
        <a href={brand.facebook} target="_blank" rel="noopener noreferrer">
          Facebook
        </a>
      </div>
      {brands.length > 0 && (
        <div className="lt-footer-brands">
          <span className="lt-footer-head">{t("BRANDS IN STOCK")}</span>
          <div>
            {brands.map((b) => (
              <Link key={b} href={brandPath(b)}>
                {b}
              </Link>
            ))}
          </div>
        </div>
      )}
      <div className="lt-footer-bottom">
        <span>
          © {new Date().getFullYear()} {brand.name}.{" "}
          {t("All rights reserved.")}
        </span>
        <a
          href="https://www.starkitetechnologies.com/"
          target="_blank"
          rel="noopener"
          className="footer-credit"
        >
          {t("Designed by Starkite Technologies")}
        </a>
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
