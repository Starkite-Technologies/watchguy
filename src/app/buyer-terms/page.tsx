import type { Metadata } from "next";
import { Header, SectionLabel } from "@/components/site-chrome";
import { Footer } from "@/components/site-footer";
import { getSettings } from "@/lib/settings";
import { writeUpSections } from "@/lib/seo";
import { brand } from "@/config/brand";
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Buyer terms",
  description: `How reserving and buying a watch from ${brand.name} works: reservation period, deposits, payment and ownership.`,
  alternates: { canonical: "/buyer-terms" },
};

const hold = (hours: number) => `${hours} hours`;

/**
 * Shows the terms the owner pastes into admin (Settings). Until then it shows
 * a plain summary of how reservations work on the site, from the settings.
 */
export default async function BuyerTermsPage() {
  const settings = await getSettings();
  const custom = settings.buyerTerms.trim();
  const sections = custom
    ? writeUpSections(custom)
    : [
        {
          heading: "Reserving a watch",
          paragraphs: [
            `When you reserve a watch on this website it is held for you for ${hold(settings.reservationHours)}, and no one else can reserve it during that time. You receive a pro-forma invoice by email with our bank details and an order reference.`,
            "If cleared payment has not reached our account by the time shown on the invoice, the reservation lapses and the watch goes back on sale. We email you when that happens.",
          ],
        },
        {
          heading: "Deposits",
          paragraphs: [
            "Some watches can be reserved with a deposit for a longer hold. The deposit amount and the hold period are shown on the watch page and on your invoice. The balance is due before collection or delivery.",
          ],
        },
        {
          heading: "Payment and ownership",
          paragraphs: [
            "Pay by bank transfer and use your order reference as the payment reference. Ownership passes to you once the full payment has cleared in our account. Sending proof of payment does not complete the sale; we confirm by email when the funds have cleared.",
          ],
        },
        {
          heading: "Returns, refunds and delivery",
          paragraphs: [
            `Please ask us about returns, deposit refunds and delivery before you pay. Write to ${brand.email} or call ${brand.phone}.`,
          ],
        },
      ];
  return (
    <>
      <Header />
      <main className="page-main section-wrap legal-page">
        <SectionLabel>BUYER TERMS</SectionLabel>
        <h1>
          Buying from
          <br />
          <em>{brand.name}.</em>
        </h1>
        {sections.map((section, i) => (
          <div key={i}>
            {section.heading && <h2>{section.heading}</h2>}
            {section.paragraphs.map((p, j) => (
              <p key={j}>{p}</p>
            ))}
          </div>
        ))}
      </main>
      <Footer />
    </>
  );
}
