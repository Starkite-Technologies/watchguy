import { Header, SectionLabel } from "@/components/site-chrome";
import { Footer } from "@/components/site-footer";
import { EnquiryForm } from "@/components/enquiry-form";
import { getContent } from "@/lib/catalogue";
import { brand } from "@/config/brand";
import { getT } from "@/lib/locale-server";
import { ArrowUpRight, MessageCircle } from "lucide-react";
export const dynamic = "force-dynamic";
export const metadata = { title: "Contact" };
export default async function Contact() {
  const [c, t] = await Promise.all([getContent(), getT()]),
    number = brand.whatsapp.replace(/\D/g, "");
  return (
    <>
      <Header />
      <main className="page-main section-wrap contact-page">
        <div>
          <SectionLabel>{t("A PERSONAL CONNECTION")}</SectionLabel>
          <h1>
            {t("Let’s make")}
            <br />
            <em>{t("time to talk.")}</em>
          </h1>
          <p>
            {t("A particular timepiece in mind? A story to share?")}
            <br />
            {t("We’d love to hear from you.")}
          </p>
          <dl className="contact-details">
            <div>
              <dt>{t("BASED IN")}</dt>
              <dd>{t(c.location)}</dd>
            </div>
            <div>
              <dt>{t("EMAIL")}</dt>
              <dd>
                {c.contactEmail.endsWith(".example") ? (
                  "Business email to be confirmed"
                ) : (
                  <a href={"mailto:" + c.contactEmail}>{c.contactEmail}</a>
                )}
              </dd>
            </div>
            <div>
              <dt>{t("TELEPHONE")}</dt>
              <dd>
                {/\d{6,}/.test(c.contactPhone.replace(/\s/g, "")) ? (
                  <a href={"tel:" + c.contactPhone.replace(/\s/g, "")}>
                    {c.contactPhone}
                  </a>
                ) : (
                  c.contactPhone
                )}
              </dd>
            </div>
          </dl>
          {number && (
            <a
              className="text-link"
              href={"https://wa.me/" + number}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={16} />
              {t("Chat on WhatsApp")} <ArrowUpRight size={16} />
            </a>
          )}
        </div>
        <div className="contact-form-panel">
          <span className="eyebrow">{t("YOUR ENQUIRY")}</span>
          <h2>{t("A conversation starts here.")}</h2>
          <EnquiryForm />
        </div>
      </main>
      <Footer />
    </>
  );
}
