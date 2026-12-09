import { Header, SectionLabel } from "@/components/site-chrome";
import { Footer } from "@/components/site-footer";
import { SellForm } from "@/components/sell-form";
import { demoEnabled } from "@/lib/catalogue";
import { LockKeyhole, Clock3 } from "lucide-react";
import { getT } from "@/lib/locale-server";
export const dynamic = "force-dynamic";
export const metadata = { title: "Sell Your Watch" };
export default async function Sell() {
  const t = await getT();
  return (
    <>
      <Header />
      <main className="page-main section-wrap sell-page">
        <div className="sell-introduction">
          <SectionLabel>{t("A NEW CHAPTER")}</SectionLabel>
          <h1>
            {t("Your watch.")}
            <br />
            <em>{t("Our showcase.")}</em>
          </h1>
          <p>
            {t(
              "Every timepiece has a story. Tell us yours, and let’s explore what comes next.",
            )}
          </p>
          <div className="sell-promise">
            <LockKeyhole size={19} />
            <div>
              <strong>{t("Private from the start.")}</strong>
              <p>
                {t("Your details and photographs are only visible to our review team.")}
              </p>
            </div>
          </div>
          <div className="sell-promise">
            <Clock3 size={19} />
            <div>
              <strong>{t("A personal consideration.")}</strong>
              <p>
                {t("No automated listings. Every submission is reviewed before publication.")}
              </p>
            </div>
          </div>
          <p className="field-note">
            {t(
              "Submitting your watch does not constitute authentication, valuation or an offer to purchase.",
            )}
          </p>
        </div>
        <SellForm demo={demoEnabled()} />
      </main>
      <Footer />
    </>
  );
}
