import type { Metadata } from "next";
import { Header, SectionLabel } from "@/components/site-chrome";
import { Footer } from "@/components/site-footer";
import { SourceForm } from "@/components/source-form";
import { brand } from "@/config/brand";
import { getT } from "@/lib/locale-server";

export const metadata: Metadata = {
  title: "Source a watch",
  description: `Looking for a particular watch? Tell ${brand.name} the brand, model and your budget and we will look for it for you.`,
  alternates: { canonical: "/source" },
};

export default async function SourcePage() {
  const t = await getT();
  return (
    <>
      <Header />
      <main className="page-main section-wrap contact-page">
        <div>
          <SectionLabel>{t("SOURCE A WATCH")}</SectionLabel>
          <h1>
            {t("Looking for")}
            <br />
            <em>{t("something specific?")}</em>
          </h1>
          <p>
            {t(
              "Tell us the brand, the model and your budget. We will look for it, and contact you when we find one that fits.",
            )}
          </p>
        </div>
        <div className="contact-form-panel">
          <span className="eyebrow">{t("YOUR REQUEST")}</span>
          <h2>{t("What are you looking for?")}</h2>
          <SourceForm />
        </div>
      </main>
      <Footer />
    </>
  );
}
