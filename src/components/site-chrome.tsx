"use client";
import Link from "next/link";
import { ThemeToggle } from "./theme-toggle";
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

export function Header() {
  const path = usePathname(),
    [scrolled, setScrolled] = useState(false),
    [open, setOpen] = useState(false);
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
          {NAV.slice(0, -1).map(([href, label]) => (
            <Link
              key={href}
              href={href}
              aria-current={path.startsWith(href) ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <Link
            href="/"
            className="header-home"
            aria-label="Home"
            aria-current={path === "/" ? "page" : undefined}
          >
            <House size={18} />
          </Link>
          <ThemeToggle />
          <Link href="/collection?focus=search" aria-label="Search watches">
            <Search size={18} />
          </Link>
          <Link href="/contact" className="header-contact">
            Contact us <ArrowUpRight size={16} />
          </Link>
          <button
            className="mobile-menu-button"
            onClick={() => setOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={22} />
          </button>
        </div>
      </header>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="mobile-menu-dialog">
          <DialogTitle className="sr-only">Navigation</DialogTitle>
          <DialogDescription className="sr-only">
            Explore the boutique
          </DialogDescription>
          <Logo dark />
          <nav aria-label="Mobile navigation">
            <DialogClose asChild>
              <Link href="/" className="menu-home">
                <House size={16} aria-hidden="true" />
                Home
              </Link>
            </DialogClose>
            <DialogClose asChild>
              <Link href="/collection?sort=newest" className="menu-new">
                <Sparkles size={16} aria-hidden="true" />
                New arrivals
              </Link>
            </DialogClose>
            {NAV.map(([href, label], i) => (
              <DialogClose asChild key={href}>
                <Link href={href}>
                  <span>0{i + 1}</span>
                  {label}
                  <ArrowUpRight size={23} />
                </Link>
              </DialogClose>
            ))}
          </nav>
          <span className="eyebrow">{brand.address}</span>
          {/* Beside the menu panel: the homepage watch, like TAG Heuer's menu.
              Clicking it goes to the homepage. */}
          <DialogClose asChild>
            <Link href="/" className="menu-visual" aria-label="Go to the homepage">
              <img src={brand.heroImage} alt="" />
              <span>
                Fine watches, honestly described.
                <small>Browse the collection</small>
              </span>
            </Link>
          </DialogClose>
        </DialogContent>
      </Dialog>
    </>
  );
}
export function Footer() {
  const whatsapp = brand.whatsapp.replace(/\D/g, "");
  return (
    <footer className="site-footer">
      <div className="footer-intro">
        <div>
          <span className="eyebrow">A PERSONAL CONNECTION</span>
          <h2>
            Good things begin
            <br />
            with a <em>conversation.</em>
          </h2>
        </div>
        <Link
          href={whatsapp ? "https://wa.me/" + whatsapp : "/contact"}
          className="footer-chat"
        >
          {whatsapp ? <MessageCircle size={20} /> : null}
          <span>{whatsapp ? "Chat on WhatsApp" : "Let’s talk time"}</span>
          <ArrowUpRight size={25} />
        </Link>
      </div>
      <div className="footer-main">
        <div>
          <Logo stacked />
          <p>
            {brand.tagline}
            <br />
            {brand.address}
          </p>
          <p className="footer-contact">
            <a href={"mailto:" + brand.email}>{brand.email}</a>
            <br />
            <a href={"tel:" + brand.phone.replace(/\s/g, "")}>{brand.phone}</a>
          </p>
        </div>
        <div className="footer-links">
          <span>EXPLORE</span>
          <Link href="/">Home</Link>
          {NAV.map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
          <Link href="/authenticate#verify">Verify a certificate</Link>
        </div>
        <div className="footer-links">
          <span>FOLLOW US</span>
          <a href={brand.instagram} target="_blank" rel="noopener noreferrer">
            Instagram{" "}
            <span className="footer-handle">{brand.instagramHandle}</span>{" "}
            <ArrowUpRight size={12} />
          </a>
          <a href={brand.facebook} target="_blank" rel="noopener noreferrer">
            Facebook <ArrowUpRight size={12} />
          </a>
          <p>
            Considered timepieces.
            <br />
            Personal connections.
          </p>
        </div>
      </div>
      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} {brand.name}
        </span>
        <div>
          <Link href="/buyer-terms">Buyer terms</Link>
          <Link href="/privacy">Privacy policy</Link>
          <Link href="/terms">Terms & conditions</Link>
          <a
            href="https://www.starkitetechnologies.com/"
            target="_blank"
            rel="noopener"
            className="footer-credit"
          >
            Designed by Starkite Technologies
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
  return (
    <section className="sell-banner section-wrap" aria-labelledby="sell">
      <div>
        <SectionLabel>SELL OR TRADE</SectionLabel>
        <h2 id="sell">
          Selling a watch?
          <br />
          <em>Four simple steps.</em>
        </h2>
        <p>
          Send us photos and the reference number and we will come back to you
          with a price.
        </p>
        <Link className="button button-dark" href="/sell">
          Sell or trade your watch <ArrowUpRight size={17} />
        </Link>
      </div>
      <ol className="sell-steps">
        {SELL_STEPS.map(([title, copy], i) => (
          <li key={title}>
            <span>0{i + 1}</span>
            <div>
              <h3>{title}</h3>
              <p>{copy}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
