"use client";
import { useT } from "./locale";
import Link from "next/link";
import { useState } from "react";
import { BadgeCheck, LoaderCircle, SearchX } from "lucide-react";

type Result =
  | { found: false }
  | {
      found: true;
      number: string;
      watch: string;
      year: number | null;
      certifiedAt: string | null;
      url: string | null;
    };

/** Check a Luxury Time Namibia certificate number. */
export function VerifyCertificate() {
  const [working, setWorking] = useState(false),
    [error, setError] = useState(""),
    [result, setResult] = useState<Result | null>(null);
  const t = useT();
  return (
    <div className="verify">
      <form
        className="verify-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const number = String(
            new FormData(e.currentTarget).get("number") || "",
          ).trim();
          setWorking(true);
          setError("");
          setResult(null);
          try {
            const response = await fetch(
              "/api/certificates?number=" + encodeURIComponent(number),
            );
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            setResult(data);
          } catch (err) {
            setError(
              err instanceof Error && err.message
                ? err.message
                : t("The check could not be completed."),
            );
          } finally {
            setWorking(false);
          }
        }}
      >
        <label>
          {t("Certificate number")}
          <div className="lt-notify-row">
            <input
              name="number"
              required
              minLength={3}
              maxLength={40}
              autoComplete="off"
              placeholder={t("As printed on your certificate")}
            />
            <button className="lt-button" disabled={working}>
              {working ? <LoaderCircle size={15} className="spin" /> : t("Verify")}
            </button>
          </div>
        </label>
      </form>
      <div aria-live="polite">
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        {result?.found === true && (
          <div className="verify-result ok">
            <BadgeCheck size={24} aria-hidden="true" />
            <div>
              <strong>
                {t("Certificate {n} is genuine.", { n: result.number })}
              </strong>
              <p>
                {t("Issued by Luxury Time Namibia for a {watch}", {
                  watch: result.watch,
                })}
                {result.year ? ` (${result.year})` : ""}
                {result.certifiedAt
                  ? `, on ${new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Windhoek" }).format(new Date(result.certifiedAt))}`
                  : ""}
                .
              </p>
              {result.url && <Link href={result.url}>{t("View the listing")}</Link>}
            </div>
          </div>
        )}
        {result?.found === false && (
          <div className="verify-result">
            <SearchX size={24} aria-hidden="true" />
            <div>
              <strong>{t("No certificate found with that number.")}</strong>
              <p>
                {t(
                  "Check the number and try again, or contact us and we will look into it.",
                )}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
