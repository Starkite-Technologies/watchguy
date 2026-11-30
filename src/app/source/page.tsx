import type { Metadata } from "next";
import { Header, Footer, SectionLabel } from "@/components/site-chrome";
import { SourceForm } from "@/components/source-form";
import { brand } from "@/config/brand";

export const metadata: Metadata = {
  title: "Source a watch",
  description: `Looking for a particular watch? Tell ${brand.name} the brand, model and your budget and we will look for it for you.`,
  alternates: { canonical: "/source" },
};

export default function SourcePage() {
  return (
    <>
      <Header />
      <main className="page-main section-wrap contact-page">
        <div>
          <SectionLabel>SOURCE A WATCH</SectionLabel>
          <h1>
            Looking for
            <br />
            <em>something specific?</em>
          </h1>
          <p>
            Tell us the brand, the model and your budget. We will look for
            it, and contact you when we find one that fits.
          </p>
        </div>
        <div className="contact-form-panel">
          <span className="eyebrow">YOUR REQUEST</span>
          <h2>What are you looking for?</h2>
          <SourceForm />
        </div>
      </main>
      <Footer />
    </>
  );
}
