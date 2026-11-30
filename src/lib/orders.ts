import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { HttpError } from "./errors";
import { adminRecipients } from "./email";
import { getSettings } from "./settings";
import { brand } from "@/config/brand";
import {
  depositFor,
  nad,
  orderRef,
  proformaText,
  windhoekTime,
} from "./order-format";
import { watchName } from "./seo";

type Tx = Prisma.TransactionClient;
const origin = () => process.env.APP_ORIGIN || "";
const watchUrl = (slug: string) => origin() + "/watches/" + slug;

async function queue(tx: Tx, to: string | string[], subject: string, text: string) {
  const list = (Array.isArray(to) ? to : [to]).filter(Boolean);
  if (list.length)
    await tx.emailOutbox.createMany({
      data: list.map((address) => ({ to: address, subject, text })),
    });
}

const liveWatch = (): Prisma.WatchWhereInput => ({
  published: true,
  ...(process.env.NODE_ENV === "production" && process.env.DEMO_MODE !== "true"
    ? { isDemo: false }
    : {}),
});

export type ReserveInput = {
  watchId: string;
  name: string;
  phone: string;
  email: string;
};

/**
 * Reserve a watch. The watch flips from AVAILABLE to RESERVED in the same
 * transaction that creates the order, and a partial unique index allows only
 * one open order per watch, so two buyers can never hold the same watch.
 */
export async function reserveWatch(input: ReserveInput) {
  const settings = await getSettings();
  return db.$transaction(async (tx) => {
    const watch = await tx.watch.findFirst({
      where: { id: input.watchId, ...liveWatch() },
    });
    if (!watch) throw new HttpError(404, "This watch is no longer listed.");
    if (!(Number(watch.price) > 0))
      throw new HttpError(
        409,
        "This watch is priced on request. Please contact us on WhatsApp or by email.",
      );
    const flipped = await tx.watch.updateMany({
      where: { id: watch.id, availability: "AVAILABLE" },
      data: { availability: "RESERVED" },
    });
    if (flipped.count !== 1)
      throw new HttpError(
        409,
        "Sorry, this watch has just been reserved by someone else. You can ask to be told if it becomes available again.",
      );
    const amount = Number(watch.price);
    const deposit = watch.depositMode
      ? depositFor(amount, watch.depositPercent)
      : null;
    const hours = watch.depositMode
      ? watch.depositHoldDays * 24
      : settings.reservationHours;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + hours * 3600_000);
    const order = await tx.order.create({
      data: {
        watchId: watch.id,
        name: input.name,
        phone: input.phone,
        email: input.email,
        amount: watch.price,
        depositAmount: deposit,
        expiresAt,
        termsAcceptedAt: now,
      },
    });
    const name = watchName(watch);
    const invoice = proformaText({
      number: order.number,
      name: input.name,
      email: input.email,
      phone: input.phone,
      watchName: name,
      watchUrl: watchUrl(watch.slug),
      amount,
      deposit,
      depositPercent: watch.depositMode ? watch.depositPercent : null,
      expiresAt,
      bank: settings,
      storeName: brand.name,
      storeEmail: brand.email,
      storePhone: brand.phone,
      termsUrl: origin() + "/buyer-terms",
    });
    await queue(tx, input.email, invoice.subject, invoice.text);
    await queue(
      tx,
      adminRecipients(),
      `New reservation ${orderRef(order.number)}: ${name}`,
      [
        `${input.name} reserved the ${name} (${nad(amount)}).`,
        `Phone / WhatsApp: ${input.phone}`,
        `Email: ${input.email}`,
        deposit !== null ? `Deposit due: ${nad(deposit)}` : "",
        `Reserved until ${windhoekTime(expiresAt)}.`,
        `Mark it paid in admin only once the money has cleared: ${origin()}/admin`,
        "",
        "Copy of the buyer's pro-forma:",
        "",
        invoice.text,
      ]
        .filter((l) => l !== "")
        .join("\n"),
    );
    return {
      reference: orderRef(order.number),
      watchName: name,
      amount,
      deposit,
      expiresAt: expiresAt.toISOString(),
      bank: {
        bankName: settings.bankName,
        accountName: settings.accountName,
        accountNumber: settings.accountNumber,
        branchCode: settings.branchCode,
        swiftCode: settings.swiftCode,
      },
    };
  });
}

/** Email everyone waiting for this watch, once. */
async function notifyWaiting(tx: Tx, watch: { id: string; slug: string; brand: string; model: string; reference: string | null }) {
  const waiting = await tx.availabilityAlert.findMany({
    where: { watchId: watch.id, notifiedAt: null },
  });
  if (!waiting.length) return;
  const name = watchName(watch);
  await queue(
    tx,
    waiting.map((a) => a.email),
    `Available again: ${name}`,
    [
      "Hello,",
      "",
      `You asked us to tell you if the ${name} became available. It is back on sale now:`,
      watchUrl(watch.slug),
      "",
      "It can be reserved by anyone, so if you want it, reserve it soon.",
      "",
      brand.name,
    ].join("\n"),
  );
  await tx.availabilityAlert.updateMany({
    where: { id: { in: waiting.map((a) => a.id) } },
    data: { notifiedAt: new Date() },
  });
}

/** Release a reserved order: the watch goes back on sale. */
async function release(
  tx: Tx,
  orderId: string,
  status: "EXPIRED" | "CANCELLED",
) {
  const order = await tx.order.findUnique({
    where: { id: orderId },
    include: { watch: true },
  });
  if (!order) throw new HttpError(404, "Order not found.");
  const changed = await tx.order.updateMany({
    where: { id: orderId, status: "RESERVED" },
    data: { status, closedAt: new Date() },
  });
  if (changed.count !== 1)
    throw new HttpError(409, "This order is no longer reserved.");
  await tx.watch.updateMany({
    where: { id: order.watchId, availability: "RESERVED" },
    data: { availability: "AVAILABLE" },
  });
  const name = watchName(order.watch);
  const ref = orderRef(order.number);
  await queue(
    tx,
    order.email,
    status === "EXPIRED"
      ? `Reservation ${ref} has lapsed`
      : `Reservation ${ref} cancelled`,
    [
      `Hello ${order.name},`,
      "",
      status === "EXPIRED"
        ? `We did not receive cleared payment for the ${name} before ${windhoekTime(order.expiresAt)}, so the reservation has lapsed and the watch is back on sale.`
        : `Your reservation of the ${name} has been cancelled and the watch is back on sale.`,
      "If you have already paid, reply to this email and we will sort it out with you.",
      "",
      watchUrl(order.watch.slug),
      "",
      brand.name,
    ].join("\n"),
  );
  await notifyWaiting(tx, order.watch);
  return order;
}

/** Called every minute by the cron. Releases reservations past their time. */
export async function expireReservations(now = new Date()) {
  const due = await db.order.findMany({
    where: { status: "RESERVED", expiresAt: { lte: now } },
    select: { id: true },
    take: 25,
  });
  let expired = 0;
  for (const { id } of due) {
    try {
      await db.$transaction((tx) => release(tx, id, "EXPIRED"));
      expired++;
    } catch {
      // Another run handled it, or it was paid in the meantime.
    }
  }
  return expired;
}

export async function cancelOrder(orderId: string, adminId: string) {
  return db.$transaction(async (tx) => {
    const order = await release(tx, orderId, "CANCELLED");
    await tx.adminActivityLog.create({
      data: {
        actorId: adminId,
        entityId: orderId,
        action: "ORDER_CANCELLED",
        detail: orderRef(order.number),
      },
    });
  });
}

/**
 * Only an administrator marks an order paid, after the money has cleared.
 * The watch then becomes SOLD and the buyer is emailed.
 */
export async function markPaid(orderId: string, adminId: string) {
  return db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { watch: true },
    });
    if (!order) throw new HttpError(404, "Order not found.");
    const now = new Date();
    const changed = await tx.order.updateMany({
      where: { id: orderId, status: "RESERVED" },
      data: { status: "PAID", paidAt: now, paidById: adminId, closedAt: now },
    });
    if (changed.count !== 1)
      throw new HttpError(409, "Only a reserved order can be marked paid.");
    await tx.watch.update({
      where: { id: order.watchId },
      data: { availability: "SOLD", soldAt: now, featured: false },
    });
    const ref = orderRef(order.number);
    const name = watchName(order.watch);
    const deposit = order.depositAmount ? Number(order.depositAmount) : null;
    await queue(
      tx,
      order.email,
      `Payment received: ${ref}`,
      [
        `Hello ${order.name},`,
        "",
        deposit !== null
          ? `Your deposit of ${nad(deposit)} for the ${name} has cleared. The watch is held for you. The balance of ${nad(Number(order.amount) - deposit)} is due before collection or delivery.`
          : `Your payment of ${nad(Number(order.amount))} for the ${name} has cleared. The watch is yours.`,
        "We will be in touch to arrange collection or delivery.",
        "",
        `Order reference: ${ref}`,
        "",
        brand.name,
      ].join("\n"),
    );
    await tx.adminActivityLog.create({
      data: {
        actorId: adminId,
        entityId: orderId,
        action: "ORDER_PAID",
        detail: ref + " · " + name,
      },
    });
  });
}

/** "Notify me if it becomes available" on a reserved watch. */
export async function addAvailabilityAlert(watchId: string, email: string) {
  const watch = await db.watch.findFirst({
    where: { id: watchId, ...liveWatch() },
  });
  if (!watch) throw new HttpError(404, "This watch is no longer listed.");
  await db.availabilityAlert.upsert({
    where: { watchId_email: { watchId, email } },
    create: { watchId, email },
    update: { notifiedAt: null },
  });
}
