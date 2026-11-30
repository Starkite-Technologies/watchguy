"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  HandCoins,
  Check,
  Minus,
  ZoomIn,
  ShieldCheck,
  BadgeCheck,
} from "lucide-react";
import type { Watch } from "@/lib/types";
import { money } from "@/lib/demo";
import { watchName } from "@/lib/seo";
import { photoAlt } from "@/lib/photos";
import { brand } from "@/config/brand";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
import { NotifyForm, OfferForm, ReserveForm } from "./buy-forms";

const holdText = (hours: number) =>
  hours % 24 === 0
    ? `${hours / 24} ${hours === 24 ? "day" : "days"}`
    : `${hours} hours`;

/** Gallery, price, status and buying actions for one watch. */
export function WatchDetail({
  watch,
  demo,
  reservationHours,
  warrantyText,
}: {
  watch: Watch;
  demo: boolean;
  reservationHours: number;
  warrantyText: string;
}) {
  const [photo, setPhoto] = useState(0),
    [zoom, setZoom] = useState(false),
    [dialog, setDialog] = useState<null | "reserve" | "offer">(null),
    [status, setStatus] = useState(watch.availability),
    [url, setUrl] = useState("");
  useEffect(() => setUrl(window.location.href), []);
  const name = watchName(watch);
  const whatsapp = brand.whatsapp.replace(/\D/g, "");
  const priced = watch.price > 0;
  const waText =
    (priced
      ? `Hello, I’m interested in the ${name}, listed at ${money(watch.price)}. `
      : `Hello, I’m interested in the ${name}. Could you send me the price? `) +
    url;
  const waLink =
    "https://wa.me/" + whatsapp + "?text=" + encodeURIComponent(waText);
  const count = watch.images.length;
  const go = (step: number) => setPhoto((photo + step + count) % count);
  const deposit = watch.depositMode
    ? {
        percent: watch.depositPercent ?? 10,
        amount: Math.ceil((watch.price * (watch.depositPercent ?? 10)) / 100),
        days: watch.depositHoldDays ?? 7,
      }
    : null;
  const available = status === "AVAILABLE" && priced;
  const onRequest = status === "AVAILABLE" && !priced;
  const sold = status === "SOLD";
  const statusLabel =
    status === "AVAILABLE" ? "Available" : sold ? "Sold" : "Reserved";

  return (
    <>
      <div className="lt-detail">
        <div className="lt-gallery">
          <div className="lt-gallery-main">
            {watch.images[photo] && (
              <button
                className="lt-zoom"
                onClick={() => setZoom(true)}
                aria-label="Enlarge photo"
              >
                <img
                  src={watch.images[photo]}
                  alt={photoAlt(watch, photo)}
                  fetchPriority={photo === 0 ? "high" : "auto"}
                />
                <span className="lt-zoom-hint" aria-hidden="true">
                  <ZoomIn size={16} /> Zoom
                </span>
              </button>
            )}
            {count > 1 && (
              <>
                <button
                  className="lt-gallery-nav prev"
                  aria-label="Previous photo"
                  onClick={() => go(-1)}
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  className="lt-gallery-nav next"
                  aria-label="Next photo"
                  onClick={() => go(1)}
                >
                  <ChevronRight size={20} />
                </button>
                <span className="lt-gallery-count">
                  {photo + 1} / {count}
                </span>
              </>
            )}
          </div>
          {count > 1 && (
            <div className="lt-thumbs">
              {watch.images.map((image, i) => (
                <button
                  key={image}
                  className={photo === i ? "active" : ""}
                  onClick={() => setPhoto(i)}
                  aria-label={"Show " + photoAlt(watch, i)}
                  aria-pressed={photo === i}
                >
                  <img src={image} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
          {demo && (
            <p className="lt-demo-note">
              Sample photo. This demo listing is not a real watch
              for sale.
            </p>
          )}
        </div>

        <div className="lt-summary">
          <p className="lt-card-brand">{watch.brand}</p>
          <h1>{name}</h1>
          <ul className="lt-facts" aria-label="Key details">
            {priced || watch.box || watch.papers ? (
              <>
                <li>
                  {watch.box ? <Check size={15} /> : <Minus size={15} />} Box
                </li>
                <li>
                  {watch.papers ? <Check size={15} /> : <Minus size={15} />}{" "}
                  Papers
                </li>
              </>
            ) : (
              <li>Box and papers: ask us</li>
            )}
            {watch.year && <li>Year {watch.year}</li>}
            <li>Condition: {watch.condition}</li>
          </ul>
          <p className="lt-summary-price">
            {money(watch.price)}
            <span className={"lt-badge lt-badge-" + status.toLowerCase()}>
              {statusLabel}
            </span>
          </p>
          {deposit && available && (
            <p className="lt-summary-seller">
              Reserve with a {deposit.percent}% deposit (
              {money(deposit.amount)}), held for {deposit.days} days.
            </p>
          )}
          <div className="lt-actions">
            {available && (
              <>
                <button
                  className="lt-button"
                  onClick={() => setDialog("reserve")}
                >
                  Reserve this watch
                </button>
                <button
                  className="lt-button lt-button-outline"
                  onClick={() => setDialog("offer")}
                >
                  <HandCoins size={17} aria-hidden="true" /> Make an offer
                </button>
              </>
            )}
            {onRequest && (
              <Link className="lt-button" href="/contact">
                Ask for the price
              </Link>
            )}
            {status === "RESERVED" && <NotifyForm watchId={watch.id} />}
            {sold && (
              <Link className="lt-button lt-button-outline" href="/source">
                Find me one like it
              </Link>
            )}
            {whatsapp && (
              <a
                className="lt-button lt-button-whatsapp"
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={17} aria-hidden="true" /> Enquire on
                WhatsApp
              </a>
            )}
          </div>
          <ul className="lt-assurance">
            {warrantyText && (
              <li>
                <ShieldCheck size={16} aria-hidden="true" />
                <span>{warrantyText}</span>
              </li>
            )}
            <li>
              <BadgeCheck size={16} aria-hidden="true" />
              <span>
                Inspected and certified by {brand.name}
                {watch.certificateNumber && (
                  <>
                    {" · "}
                    <Link href="/authenticate#verify">
                      Certificate {watch.certificateNumber}
                    </Link>
                  </>
                )}
              </span>
            </li>
          </ul>
        </div>
      </div>

      {!sold && (
        <div className="lt-sticky-bar" aria-hidden={dialog !== null}>
          <div>
            <strong>{name}</strong>
            <span>{money(watch.price)}</span>
          </div>
          {available ? (
            <button className="lt-button" onClick={() => setDialog("reserve")}>
              Reserve
            </button>
          ) : (
            <a
              className="lt-button lt-button-whatsapp"
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp
            </a>
          )}
        </div>
      )}

      <Dialog open={zoom} onOpenChange={setZoom}>
        <DialogContent className="lt-lightbox">
          <DialogTitle className="sr-only">{photoAlt(watch, photo)}</DialogTitle>
          <DialogDescription className="sr-only">
            Enlarged photo {photo + 1} of {count}
          </DialogDescription>
          {watch.images[photo] && (
            <img src={watch.images[photo]} alt={photoAlt(watch, photo)} />
          )}
          {count > 1 && (
            <div className="lt-lightbox-nav">
              <button onClick={() => go(-1)} aria-label="Previous photo">
                <ChevronLeft size={22} />
              </button>
              <span>
                {photo + 1} / {count}
              </span>
              <button onClick={() => go(1)} aria-label="Next photo">
                <ChevronRight size={22} />
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={dialog !== null}
        onOpenChange={(o) => !o && setDialog(null)}
      >
        <DialogContent>
          <DialogTitle className="dialog-heading">
            {dialog === "offer" ? "Make an offer" : "Reserve this watch"}
          </DialogTitle>
          <DialogDescription>
            {name} · {money(watch.price)}
          </DialogDescription>
          {dialog === "reserve" && (
            <ReserveForm
              watchId={watch.id}
              watchName={name}
              price={watch.price}
              deposit={deposit}
              holdText={holdText(reservationHours)}
              onReserved={() => setStatus("RESERVED")}
            />
          )}
          {dialog === "offer" && (
            <OfferForm watchId={watch.id} watchName={name} price={watch.price} />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
