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
import { useConverted, useT, usePrice } from "./locale";
import type { T } from "@/lib/i18n";

const holdText = (hours: number, t: T) =>
  hours % 24 === 0
    ? hours === 24
      ? t("1 day")
      : t("{n} days", { n: hours / 24 })
    : t("{n} hours", { n: hours });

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
  const t = useT();
  const price = usePrice();
  const converted = useConverted();
  const whatsapp = brand.whatsapp.replace(/\D/g, "");
  const priced = watch.price > 0;
  const waText =
    (priced
      ? t("Hello, I’m interested in the {name}, listed at {price}. ", {
          name,
          price: money(watch.price),
        })
      : t("Hello, I’m interested in the {name}. Could you send me the price? ", {
          name,
        })) +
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
    status === "AVAILABLE" ? t("Available") : sold ? t("Sold") : t("Reserved");

  return (
    <>
      <div className="lt-detail">
        <div className="lt-gallery">
          <div className="lt-gallery-main">
            {watch.images[photo] && (
              <button
                className="lt-zoom"
                onClick={() => setZoom(true)}
                aria-label={t("Enlarge photo")}
              >
                <img
                  src={watch.images[photo]}
                  alt={photoAlt(watch, photo)}
                  fetchPriority={photo === 0 ? "high" : "auto"}
                />
                <span className="lt-zoom-hint" aria-hidden="true">
                  <ZoomIn size={16} /> {t("Zoom")}
                </span>
              </button>
            )}
            {count > 1 && (
              <>
                <button
                  className="lt-gallery-nav prev"
                  aria-label={t("Previous photo")}
                  onClick={() => go(-1)}
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  className="lt-gallery-nav next"
                  aria-label={t("Next photo")}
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
                  aria-label={t("Show photo {n}", { n: i + 1 })}
                  aria-pressed={photo === i}
                >
                  <img src={image} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
          {demo && (
            <p className="lt-demo-note">
              {t("Sample photo. This demo listing is not a real watch for sale.")}
            </p>
          )}
        </div>

        <div className="lt-summary">
          <p className="lt-card-brand">{watch.brand}</p>
          <h1>{name}</h1>
          <ul className="lt-facts" aria-label={t("Key details")}>
            {priced || watch.box || watch.papers ? (
              <>
                <li>
                  {watch.box ? <Check size={15} /> : <Minus size={15} />}{" "}
                  {t("Box")}
                </li>
                <li>
                  {watch.papers ? <Check size={15} /> : <Minus size={15} />}{" "}
                  {t("Papers")}
                </li>
              </>
            ) : (
              <li>{t("Box and papers: ask us")}</li>
            )}
            {watch.year && (
              <li>
                {t("Year")} {watch.year}
              </li>
            )}
            <li>
              {t("Condition")}: {t(watch.condition)}
            </li>
          </ul>
          <p className="lt-summary-price">
            {price(watch.price)}
            <span className={"lt-badge lt-badge-" + status.toLowerCase()}>
              {statusLabel}
            </span>
          </p>
          {converted && watch.price > 0 && (
            <p className="lt-price-note">
              {t("Approximate, converted from {nad} at today’s rate. You pay in N$.", {
                nad: money(watch.price),
              })}
            </p>
          )}
          {deposit && available && (
            <p className="lt-summary-seller">
              {t("Reserve with a {p}% deposit ({amount}), held for {d} days.", {
                p: deposit.percent,
                amount: money(deposit.amount),
                d: deposit.days,
              })}
            </p>
          )}
          <div className="lt-actions">
            {available && (
              <>
                <button
                  className="lt-button"
                  onClick={() => setDialog("reserve")}
                >
                  {t("Reserve this watch")}
                </button>
                <button
                  className="lt-button lt-button-outline"
                  onClick={() => setDialog("offer")}
                >
                  <HandCoins size={17} aria-hidden="true" /> {t("Make an offer")}
                </button>
              </>
            )}
            {onRequest && (
              <Link className="lt-button" href="/contact">
                {t("Ask for the price")}
              </Link>
            )}
            {status === "RESERVED" && <NotifyForm watchId={watch.id} />}
            {sold && (
              <Link className="lt-button lt-button-outline" href="/source">
                {t("Find me one like it")}
              </Link>
            )}
            {whatsapp && (
              <a
                className="lt-button lt-button-whatsapp"
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={17} aria-hidden="true" />{" "}
                {t("Enquire on WhatsApp")}
              </a>
            )}
          </div>
          <ul className="lt-assurance">
            {warrantyText && (
              <li>
                <ShieldCheck size={16} aria-hidden="true" />
                <span>{t(warrantyText)}</span>
              </li>
            )}
            <li>
              <BadgeCheck size={16} aria-hidden="true" />
              <span>
                {t("Inspected and certified by {name}", { name: brand.name })}
                {watch.certificateNumber && (
                  <>
                    {" · "}
                    <Link href="/authenticate#verify">
                      {t("Certificate")} {watch.certificateNumber}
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
            <span>{price(watch.price)}</span>
          </div>
          {available ? (
            <button className="lt-button" onClick={() => setDialog("reserve")}>
              {t("Reserve")}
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
            {t("Enlarged photo {n} of {count}", { n: photo + 1, count })}
          </DialogDescription>
          {watch.images[photo] && (
            <img src={watch.images[photo]} alt={photoAlt(watch, photo)} />
          )}
          {count > 1 && (
            <div className="lt-lightbox-nav">
              <button onClick={() => go(-1)} aria-label={t("Previous photo")}>
                <ChevronLeft size={22} />
              </button>
              <span>
                {photo + 1} / {count}
              </span>
              <button onClick={() => go(1)} aria-label={t("Next photo")}>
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
            {dialog === "offer" ? t("Make an offer") : t("Reserve this watch")}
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
              holdText={holdText(reservationHours, t)}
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
