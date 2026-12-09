import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BadgeCheck, FileCheck, Search, Wrench } from "lucide-react";
import { Header, SectionLabel } from "@/components/site-chrome";
import { Footer } from "@/components/site-footer";
import { VerifyCertificate } from "@/components/verify-certificate";
import { brand } from "@/config/brand";
import { getT } from "@/lib/locale-server";

export const metadata: Metadata = {
  title: "How we authenticate",
  description: `How ${brand.name} checks and certifies every pre-owned watch before it is listed, and how to verify a certificate.`,
  alternates: { canonical: "/authenticate" },
};

const STEPS = [
  [BadgeCheck, "Hand-selected", "We only take on watches we are happy to put our name to."],
  [Search, "Checked by our watchmaker", "Every watch is examined by our preferred watchmaker before it goes on sale."],
  [Wrench, "Serviced where required", "If a watch needs work, it is done before it is listed."],
  [FileCheck, "Certified", "Each watch gets a {name} certificate with its own number. You can check that number on this page at any time."],
] as const;

export default async function AuthenticatePage() {
  const t = await getT();
  return (
    <>
      <Header />
      <main className="page-main section-wrap legal-page">
        <SectionLabel>{t("HOW WE AUTHENTICATE")}</SectionLabel>
        <h1>
          {t("Inspected and certified")}
          <br />
          <em>{t("before it is listed.")}</em>
        </h1>
        <p>
          {t(
            "Every watch on this site has been through the same steps. The listing shows what comes with it (box, papers, year and condition), and the photos are of the watch you will receive.",
          )}
        </p>
        <ol className="auth-steps">
          {STEPS.map(([Icon, title, copy], i) => (
            <li key={title}>
              <span className="auth-step-number">0{i + 1}</span>
              <Icon size={22} aria-hidden="true" />
              <h2>{t(title)}</h2>
              <p>{t(copy, { name: brand.name })}</p>
            </li>
          ))}
        </ol>
        <section id="verify" className="verify-section" aria-labelledby="verify-title">
          <h2 id="verify-title">{t("Verify a certificate")}</h2>
          <p>
            {t(
              "Enter the number from a {name} certificate to check that we issued it and which watch it belongs to.",
              { name: brand.name },
            )}
          </p>
          <VerifyCertificate />
        </section>
        <p>
          {t("Questions about a particular watch?")}{" "}
          <Link href="/contact">
            {t("Contact us")} <ArrowUpRight size={14} />
          </Link>
        </p>
      </main>
      <Footer />
    </>
  );
}
