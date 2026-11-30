"use client";
import { useT } from "./locale";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Upload,
  X,
  LoaderCircle,
  LockKeyhole,
} from "lucide-react";
import { money } from "@/lib/demo";
import { BotCheck } from "./bot-check";
import { PhotoError, preparePhotos } from "@/lib/prepare-photo";
type Values = {
  name: string;
  email: string;
  phone: string;
  preferredContactMethod: string;
  brand: string;
  model: string;
  reference: string;
  year: string;
  condition: string;
  price: string;
  description: string;
  defects: string;
  box: boolean;
  papers: boolean;
  consent: boolean;
  website: string;
};
const initial: Values = {
  name: "",
  email: "",
  phone: "",
  preferredContactMethod: "Email",
  brand: "",
  model: "",
  reference: "",
  year: "",
  condition: "",
  price: "",
  description: "",
  defects: "",
  box: false,
  papers: false,
  consent: false,
  website: "",
};
const steps = [
  "Your details",
  "The timepiece",
  "Photographs",
  "Review & submit",
];
export function SellForm({ demo = false }: { demo?: boolean }) {
  const [step, setStep] = useState(0),
    [values, setValues] = useState(initial),
    [files, setFiles] = useState<File[]>([]),
    [previews, setPreviews] = useState<string[]>([]),
    [working, setWorking] = useState(false),
    [error, setError] = useState(""),
    [progress, setProgress] = useState(0),
    [reference, setReference] = useState(""),
    [token, setToken] = useState(""),
    [botKey, setBotKey] = useState(0),
    [preparing, setPreparing] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const t = useT();
  useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    return () => urls.forEach(URL.revokeObjectURL);
  }, [files]);
  function set<K extends keyof Values>(key: K, value: Values[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }
  const field = (
    name: keyof Values,
    label: string,
    opts: { required?: boolean; type?: string; placeholder?: string } = {},
  ) => (
    <label>
      {t(label)}
      <input
        name={name}
        type={opts.type || "text"}
        value={String(values[name])}
        onChange={(e) => set(name, e.target.value as never)}
        required={opts.required ?? true}
        maxLength={name === "email" ? 200 : 120}
        placeholder={opts.placeholder && t(opts.placeholder)}
        min={
          opts.type === "number" ? (name === "year" ? 1900 : 0.01) : undefined
        }
        max={
          opts.type === "number"
            ? name === "year"
              ? new Date().getFullYear() + 1
              : 99999999
            : undefined
        }
        step={name === "price" ? ".01" : undefined}
        autoComplete={
          name === "name"
            ? "name"
            : name === "email"
              ? "email"
              : name === "phone"
                ? "tel"
                : undefined
        }
      />
    </label>
  );
  function next(value: number) {
    setStep(value);
    setError("");
    requestAnimationFrame(() => heading.current?.focus());
  }
  async function addFiles(incoming: File[]) {
    if (files.length + incoming.length > 6) {
      setError(t("Please choose no more than six photographs."));
      return;
    }
    setPreparing(true);
    setError("");
    try {
      const ready = await preparePhotos(incoming);
      setFiles((current) => [...current, ...ready].slice(0, 6));
    } catch (e) {
      setError(
        e instanceof PhotoError
          ? e.message
          : t("A photo could not be prepared. Please try a different one."),
      );
    } finally {
      setPreparing(false);
    }
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (step === 2 && files.length < 3) {
      setError(t("Please add at least three clear photographs."));
      return;
    }
    if (step < 3) {
      next(step + 1);
      return;
    }
    setWorking(true);
    setProgress(0);
    const body = new FormData();
    Object.entries(values).forEach(([key, value]) =>
      body.append(key, String(value)),
    );
    body.append("botToken", token);
    files.forEach((file) => body.append("photos", file));
    try {
      const result = await new Promise<{ id: string }>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", "/api/submissions");
        xhr.timeout = 120000;
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable)
            setProgress(Math.round((e.loaded / e.total) * 100));
        };
        xhr.onload = () => {
          try {
            const data = JSON.parse(xhr.responseText);
            if (xhr.status >= 200 && xhr.status < 300) resolve(data);
            else
              reject(
                new Error(data.error || t("The submission could not be saved.")),
              );
          } catch (error) {
            reject(error);
          }
        };
        xhr.onerror = () =>
          reject(
            new Error(t("The connection was interrupted. Please try again.")),
          );
        xhr.ontimeout = () =>
          reject(new Error(t("The upload timed out. Please try again.")));
        xhr.send(body);
      });
      setReference(result.id);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : t("The submission could not be sent."),
      );
      setToken("");
      setBotKey((k) => k + 1);
    } finally {
      setWorking(false);
    }
  }
  if (reference)
    return (
      <div className="submission-success">
        <span className="success-circle">
          <Check size={30} />
        </span>
        <div className="eyebrow">{t("PRIVATELY RECEIVED")}</div>
        <h2>
          {t("A new chapter")}
          <br />
          <em>{t("is in motion.")}</em>
        </h2>
        <p>
          {t(
            "Your watch is securely saved and pending review. Our team will contact you using the details you shared.",
          )}
        </p>
        <code>
          {t("YOUR REFERENCE")}: {reference.slice(0, 8).toUpperCase()}
        </code>
        <p className="field-note">
          {t("An acknowledgement email will follow when email delivery is configured.")}
        </p>
        <Link href="/collection" className="button button-dark">
          {t("Explore the collection")} <ArrowUpRight size={16} />
        </Link>
      </div>
    );
  return (
    <div className="seller-form-shell">
      <div className="form-progress">
        {steps.map((name, i) => (
          <button
            key={name}
            onClick={() => next(i)}
            disabled={i > step || working}
            className={i === step ? "active" : i < step ? "complete" : ""}
            aria-current={i === step ? "step" : undefined}
          >
            <span>
              {i < step ? <Check size={12} /> : String(i + 1).padStart(2, "0")}
            </span>
            <small>{t(name)}</small>
          </button>
        ))}
      </div>
      <form className="sell-form" onSubmit={submit}>
        <div className="step-title">
          <span className="eyebrow">
            {t("STEP")} 0{step + 1} / 04
          </span>
          <h2 ref={heading} tabIndex={-1}>
            {t(steps[step])}
          </h2>
          <p>
            {t(
              [
                "A personal connection starts here.",
                "Tell us what makes your timepiece special.",
                "A closer look makes all the difference.",
                "Take a moment to confirm the details.",
              ][step],
            )}
          </p>
        </div>
        {demo && (
          <p className="preview-note">
            {t("Design preview. Please use sample information; submissions are not connected.")}
          </p>
        )}
        {step === 0 && (
          <>
            {field("name", "Full name")}
            {field("email", "Email address", { type: "email" })}
            {field("phone", "Phone number", { type: "tel" })}
            <label>
              {t("Preferred contact method")}
              <select
                value={values.preferredContactMethod}
                onChange={(e) => set("preferredContactMethod", e.target.value)}
              >
                {["Email", "Phone", "WhatsApp"].map((c) => (
                  <option key={c} value={c}>
                    {t(c)}
                  </option>
                ))}
              </select>
            </label>
            <div className="form-privacy">
              <LockKeyhole size={18} />
              <p>
                {t(
                  "Your contact information is private. It will never appear on a public listing.",
                )}
              </p>
            </div>
          </>
        )}
        {step === 1 && (
          <>
            <div className="form-grid">
              {field("brand", "Watch brand", {
                placeholder: "e.g. the watchmaker’s name",
              })}
              {field("model", "Model")}
              {field("reference", "Reference number (optional)", {
                required: false,
              })}
              {field("year", "Year (optional)", {
                required: false,
                type: "number",
              })}
            </div>
            <div className="form-grid">
              <label>
                {t("Condition")}
                <select
                  aria-label={t("Watch condition")}
                  required
                  value={values.condition}
                  onChange={(e) => set("condition", e.target.value)}
                >
                  <option value="">{t("Select condition")}</option>
                  {["Unworn", "Excellent", "Very good", "Good", "Fair"].map(
                    (c) => (
                      <option key={c} value={c}>
                        {t(c)}
                      </option>
                    ),
                  )}
                </select>
              </label>
              {field("price", "Asking price (N$)", { type: "number" })}
            </div>
            <label>
              {t("Description")}
              <textarea
                required
                maxLength={3000}
                rows={4}
                value={values.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder={t("History, servicing and anything else we should know.")}
              />
            </label>
            <label>
              {t("Known defects or damage")}
              <textarea
                maxLength={1500}
                rows={2}
                value={values.defects}
                onChange={(e) => set("defects", e.target.value)}
                placeholder={t("Please describe wear or damage, or state “none known”.")}
              />
            </label>
            <div className="provenance-options">
              {(
                [
                  ["box", "Original box included"],
                  ["papers", "Original papers included"],
                ] as const
              ).map(([key, label]) => (
                <label className="checkbox-label" key={key}>
                  <input
                    type="checkbox"
                    checked={values[key]}
                    onChange={(e) => set(key, e.target.checked)}
                  />
                  {t(label)}
                </label>
              ))}
            </div>
          </>
        )}
        {step === 2 && (
          <>
            <label className="photo-upload">
              <Upload size={27} />
              <strong>{t("Add your photographs")}</strong>
              <span>{t("Front, back, side, clasp, and close-up details")}</span>
              <small>
                {preparing
                  ? t("Preparing your photos…")
                  : t("3 to 6 photos, straight from your phone or camera")}
              </small>
              <input
                type="file"
                accept="image/*"
                disabled={preparing}
                multiple
                aria-label={t("Upload watch photographs")}
                onChange={(e) => {
                  addFiles([...(e.target.files || [])]);
                  e.target.value = "";
                }}
              />
            </label>
            <p className="field-note">
              {t(
                "Use clear, well-lit photographs. Do not include personal documents, addresses or payment details.",
              )}
            </p>
            <div className="photo-preview-grid">
              {previews.map((url, i) => (
                <div key={url}>
                  <img src={url} alt={t("Watch photograph {n}", { n: i + 1 })} />
                  <button
                    type="button"
                    onClick={() => setFiles(files.filter((_, j) => j !== i))}
                    aria-label={t("Remove photograph {n}", { n: i + 1 })}
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
        {step === 3 && (
          <>
            <div className="review-summary">
              <span className="eyebrow">{t("YOUR TIMEPIECE")}</span>
              <h3>
                {values.brand} {values.model}
              </h3>
              <dl>
                {[
                  ["Seller", values.name],
                  ["Email", values.email],
                  ["Phone", values.phone],
                  ["Contact preference", t(values.preferredContactMethod)],
                  ["Reference", values.reference || t("Not supplied")],
                  ["Year", values.year || t("Not supplied")],
                  ["Condition", t(values.condition)],
                  ["Asking price", money(Number(values.price))],
                  [
                    "Included",
                    [values.box && t("Box"), values.papers && t("Papers")]
                      .filter(Boolean)
                      .join(", ") || t("Watch only"),
                  ],
                  ["Photographs", String(files.length)],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt>{t(label)}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <p>{values.description}</p>
              <p>
                <strong>{t("Known defects:")}</strong>{" "}
                {values.defects || t("Not supplied")}
              </p>
            </div>
            <label className="checkbox-label consent">
              <input
                type="checkbox"
                required
                checked={values.consent}
                onChange={(e) => set("consent", e.target.checked)}
              />
              <span>
                {t(
                  "I have the right to sell this watch and share these photographs, and consent to the private submission and review process. I accept the",
                )}{" "}
                <Link href="/terms" target="_blank">
                  {t("submission terms")}
                </Link>{" "}
                {t("and")}{" "}
                <Link href="/privacy" target="_blank">
                  {t("privacy policy")}
                </Link>
                .
              </span>
            </label>
            <p className="field-note">
              {t(
                "Submission is not authentication, valuation, acceptance for listing or an offer to buy. Your watch remains private until explicitly approved.",
              )}
            </p>
            <BotCheck key={botKey} action="submission" onToken={setToken} />
          </>
        )}
        <div className="honeypot" aria-hidden="true">
          <input
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            aria-label="Leave empty"
            value={values.website}
            onChange={(e) => set("website", e.target.value)}
          />
        </div>
        {working && (
          <div className="upload-progress" role="status">
            <div>
              <span>
                {progress < 100
                  ? t("Uploading photographs")
                  : t("Saving your private submission")}
              </span>
              <span>{progress}%</span>
            </div>
            <progress max={100} value={progress} />
          </div>
        )}
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="form-navigation">
          {step > 0 ? (
            <button
              className="back-step"
              type="button"
              disabled={working}
              onClick={() => next(step - 1)}
            >
              <ArrowLeft size={15} />
              {t("Back")}
            </button>
          ) : (
            <span className="field-note">{t("No account required.")}</span>
          )}
          <button
            type="submit"
            className="button button-dark"
            disabled={working || preparing}
          >
            {working ? (
              <>
                {t("Please wait")} <LoaderCircle size={16} className="spin" />
              </>
            ) : step < 3 ? (
              <>
                {t("Continue")} <ArrowRight size={16} />
              </>
            ) : (
              <>
                {t("Submit for review")} <ArrowUpRight size={16} />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
