"use client";
import { useState } from "react";
import { ArrowUpRight, Check, LoaderCircle } from "lucide-react";
import { BotCheck } from "./bot-check";

/** "Looking for something specific?" request form. */
export function SourceForm() {
  const [working, setWorking] = useState(false),
    [error, setError] = useState(""),
    [sent, setSent] = useState(false),
    [token, setToken] = useState(""),
    [key, setKey] = useState(0);
  if (sent)
    return (
      <div className="form-success">
        <Check size={35} />
        <h2>We are on the lookout.</h2>
        <p>
          Thank you. We will contact you when we find a watch that matches
          your request, or if we have questions.
        </p>
      </div>
    );
  return (
    <form
      className="enquiry-form"
      onSubmit={async (e) => {
        e.preventDefault();
        setWorking(true);
        setError("");
        const f = new FormData(e.currentTarget);
        try {
          const response = await fetch("/api/source", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              brand: f.get("brand"),
              model: f.get("model"),
              budget: f.get("budget"),
              name: f.get("name"),
              email: f.get("email"),
              phone: f.get("phone"),
              notes: f.get("notes"),
              consent: f.get("consent") === "on",
              website: f.get("website") || "",
              botToken: token,
            }),
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error);
          setSent(true);
        } catch (err) {
          setError(
            err instanceof Error && err.message
              ? err.message
              : "We could not send your request.",
          );
          setToken("");
          setKey((k) => k + 1);
        } finally {
          setWorking(false);
        }
      }}
    >
      <div className="form-grid">
        <label>
          Brand
          <input name="brand" required maxLength={80} placeholder="Rolex" />
        </label>
        <label>
          Model or reference
          <input
            name="model"
            maxLength={120}
            placeholder="Submariner Date 126610LN"
          />
        </label>
      </div>
      <label>
        Budget (N$)
        <input
          name="budget"
          maxLength={60}
          inputMode="numeric"
          placeholder="e.g. 150,000 to 200,000"
        />
      </label>
      <div className="form-grid">
        <label>
          Your name
          <input name="name" required maxLength={120} autoComplete="name" />
        </label>
        <label>
          Email address
          <input
            name="email"
            type="email"
            required
            maxLength={200}
            autoComplete="email"
          />
        </label>
      </div>
      <label>
        Cell or WhatsApp (optional)
        <input name="phone" type="tel" maxLength={40} autoComplete="tel" />
      </label>
      <label>
        Anything else (optional)
        <textarea
          name="notes"
          rows={3}
          maxLength={1500}
          placeholder="Year, dial colour, box and papers, how soon you need it"
        />
      </label>
      <div className="honeypot" aria-hidden="true">
        <input
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          aria-label="Leave empty"
        />
      </div>
      <label className="checkbox-label">
        <input name="consent" type="checkbox" required />I agree to be
        contacted about this request and accept the privacy policy.
      </label>
      <BotCheck key={key} action="source" onToken={setToken} />
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button className="button button-dark full" disabled={working}>
        {working ? (
          <LoaderCircle size={16} className="spin" />
        ) : (
          <>
            Send request <ArrowUpRight size={16} />
          </>
        )}
      </button>
    </form>
  );
}
