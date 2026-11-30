"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Bell, Check, LoaderCircle } from "lucide-react";
import { BotCheck } from "./bot-check";
import { money } from "@/lib/demo";

/** Shared submit logic: JSON POST, bot check, honeypot, error message. */
function useSubmit(action: string) {
  const [working, setWorking] = useState(false),
    [error, setError] = useState(""),
    [token, setToken] = useState(""),
    [botKey, setBotKey] = useState(0);
  async function submit<T>(url: string, body: Record<string, unknown>) {
    setWorking(true);
    setError("");
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, botToken: token }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Please try again.");
      return data as T;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again.");
      setToken("");
      setBotKey((k) => k + 1);
      return null;
    } finally {
      setWorking(false);
    }
  }
  const extras = (
    <>
      <div className="honeypot" aria-hidden="true">
        <input
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          aria-label="Leave empty"
        />
      </div>
      <BotCheck key={botKey} action={action} onToken={setToken} />
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </>
  );
  return { working, submit, extras };
}

type Order = {
  reference: string;
  watchName: string;
  amount: number;
  deposit: number | null;
  expiresAt: string;
  bank: {
    bankName: string;
    accountName: string;
    accountNumber: string;
    branchCode: string;
    swiftCode: string;
  };
};

const when = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Windhoek",
  }).format(new Date(iso));

/** Reserve form: name, cell/WhatsApp, email, Buyer Terms. */
export function ReserveForm({
  watchId,
  watchName,
  price,
  deposit,
  holdText,
  onReserved,
}: {
  watchId: string;
  watchName: string;
  price: number;
  deposit: { percent: number; amount: number; days: number } | null;
  holdText: string;
  onReserved?: () => void;
}) {
  const { working, submit, extras } = useSubmit("reserve");
  const [order, setOrder] = useState<Order | null>(null);
  if (order) {
    const due = order.deposit ?? order.amount;
    const bank = order.bank;
    return (
      <div className="lt-proforma" role="status">
        <Check size={30} aria-hidden="true" />
        <h2>Reserved for you</h2>
        <p>
          The {order.watchName} is held for you until{" "}
          <strong>{when(order.expiresAt)}</strong> (Windhoek time). We have
          emailed you this pro-forma invoice.
        </p>
        <dl>
          <div>
            <dt>Order reference</dt>
            <dd>{order.reference}</dd>
          </div>
          <div>
            <dt>{order.deposit !== null ? "Deposit to pay now" : "Amount to pay"}</dt>
            <dd>{money(due)}</dd>
          </div>
          {bank.bankName && bank.accountNumber ? (
            <>
              <div>
                <dt>Bank</dt>
                <dd>{bank.bankName}</dd>
              </div>
              <div>
                <dt>Account name</dt>
                <dd>{bank.accountName}</dd>
              </div>
              <div>
                <dt>Account number</dt>
                <dd>{bank.accountNumber}</dd>
              </div>
              {bank.branchCode && (
                <div>
                  <dt>Branch code</dt>
                  <dd>{bank.branchCode}</dd>
                </div>
              )}
              {bank.swiftCode && (
                <div>
                  <dt>SWIFT</dt>
                  <dd>{bank.swiftCode}</dd>
                </div>
              )}
            </>
          ) : (
            <div>
              <dt>Bank details</dt>
              <dd>We will send them to you shortly.</dd>
            </div>
          )}
          <div>
            <dt>Payment reference</dt>
            <dd>{order.reference}</dd>
          </div>
        </dl>
        <p className="field-note">
          Use {order.reference} as the payment reference. The watch is yours
          once the payment has cleared in our account; we confirm by email.
        </p>
      </div>
    );
  }
  return (
    <form
      className="enquiry-form"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const result = await submit<{ order: Order }>("/api/orders", {
          watchId,
          name: form.get("name"),
          phone: form.get("phone"),
          email: form.get("email"),
          terms: form.get("terms") === "on",
          website: form.get("website") || "",
        });
        if (result) {
          setOrder(result.order);
          onReserved?.();
        }
      }}
    >
      <p className="lt-reserve-summary">
        {deposit
          ? `Reserve with a ${deposit.percent}% deposit of ${money(deposit.amount)}. We hold the watch for ${deposit.days} days while you pay.`
          : `Reserve now and we hold the ${watchName} for ${holdText} while you pay ${money(price)} by bank transfer.`}
      </p>
      <label>
        Your name
        <input name="name" required maxLength={120} autoComplete="name" />
      </label>
      <div className="form-grid">
        <label>
          Cell or WhatsApp number
          <input
            name="phone"
            type="tel"
            required
            maxLength={40}
            autoComplete="tel"
            placeholder="+264 81 ..."
          />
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
      <label className="checkbox-label">
        <input name="terms" type="checkbox" required />
        <span>
          I accept the{" "}
          <Link href="/buyer-terms" target="_blank">
            Buyer Terms
          </Link>
          .
        </span>
      </label>
      {extras}
      <button className="button button-dark full" disabled={working}>
        {working ? (
          <LoaderCircle size={16} className="spin" />
        ) : (
          <>
            Reserve this watch <ArrowUpRight size={16} />
          </>
        )}
      </button>
      <p className="field-note">
        You will get a pro-forma invoice with our bank details by email. If
        payment has not cleared in time, the watch goes back on sale.
      </p>
    </form>
  );
}

/** Make an offer: goes to us, the watch status does not change. */
export function OfferForm({
  watchId,
  watchName,
  price,
}: {
  watchId: string;
  watchName: string;
  price: number;
}) {
  const { working, submit, extras } = useSubmit("offer");
  const [sent, setSent] = useState(false);
  if (sent)
    return (
      <div className="form-success">
        <Check size={35} />
        <h2>Offer sent</h2>
        <p>
          Thank you. We will reply to your offer by email or phone. The watch
          stays on sale until it is reserved or sold.
        </p>
      </div>
    );
  return (
    <form
      className="enquiry-form"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const amount = String(form.get("amount") || "").replace(/[^\d.]/g, "");
        const ok = await submit("/api/enquiries", {
          kind: "OFFER",
          watchId,
          offerAmount: amount,
          name: form.get("name"),
          email: form.get("email"),
          phone: form.get("phone") || undefined,
          message:
            `Offer of N$ ${amount} for the ${watchName} (listed at ${money(price)}).` +
            (form.get("note") ? "\n\n" + form.get("note") : ""),
          consent: form.get("consent") === "on",
          website: form.get("website") || "",
        });
        if (ok) setSent(true);
      }}
    >
      <label>
        Your offer (N$)
        <input
          name="amount"
          inputMode="numeric"
          required
          pattern="[0-9 ,.]+"
          placeholder={String(Math.round(price * 0.9))}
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
        <textarea name="note" rows={3} maxLength={1200} />
      </label>
      <label className="checkbox-label">
        <input name="consent" type="checkbox" required />I agree to be
        contacted about this offer and accept the privacy policy.
      </label>
      {extras}
      <button className="button button-dark full" disabled={working}>
        {working ? <LoaderCircle size={16} className="spin" /> : "Send offer"}
      </button>
    </form>
  );
}

/** "Notify me if it becomes available" for reserved watches. */
export function NotifyForm({ watchId }: { watchId: string }) {
  const { working, submit, extras } = useSubmit("alert");
  const [sent, setSent] = useState(false);
  if (sent)
    return (
      <p className="lt-notify-done" role="status">
        <Check size={16} aria-hidden="true" /> We will email you if this watch
        becomes available again.
      </p>
    );
  return (
    <form
      className="lt-notify"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const ok = await submit("/api/alerts", {
          watchId,
          email: form.get("email"),
          website: form.get("website") || "",
        });
        if (ok) setSent(true);
      }}
    >
      <label>
        <span>
          <Bell size={15} aria-hidden="true" /> Notify me if it becomes
          available
        </span>
        <div className="lt-notify-row">
          <input
            name="email"
            type="email"
            required
            maxLength={200}
            autoComplete="email"
            placeholder="Your email"
            aria-label="Your email"
          />
          <button className="lt-button" disabled={working}>
            {working ? <LoaderCircle size={15} className="spin" /> : "Notify me"}
          </button>
        </div>
      </label>
      {extras}
    </form>
  );
}
