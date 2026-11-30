// Pure helpers for orders: references, amounts and email text. No server
// imports, so they can be unit tested.

export const orderRef = (n: number) => "LT-" + String(n).padStart(4, "0");

export const nad = (amount: number) =>
  "N$ " +
  new Intl.NumberFormat("en-NA", {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);

export const windhoekTime = (d: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Windhoek",
  }).format(d) + " (Windhoek time)";

/** Deposit rounded up to the next whole N$. */
export const depositFor = (price: number, percent: number) =>
  Math.ceil((price * percent) / 100);

export type Bank = {
  bankName: string;
  accountName: string;
  accountNumber: string;
  branchCode: string;
  swiftCode: string;
};

export type ProformaInput = {
  number: number;
  name: string;
  email: string;
  phone: string;
  watchName: string;
  watchUrl: string;
  amount: number;
  deposit: number | null;
  depositPercent: number | null;
  expiresAt: Date;
  bank: Bank;
  storeName: string;
  storeEmail: string;
  storePhone: string;
  termsUrl: string;
};

export function proformaText(p: ProformaInput) {
  const ref = orderRef(p.number);
  const due = p.deposit ?? p.amount;
  const hasBank = !!(p.bank.bankName && p.bank.accountNumber);
  const lines = [
    `PRO-FORMA INVOICE ${ref}`,
    p.storeName,
    "",
    `Hello ${p.name},`,
    "",
    `Thank you. The watch below is reserved for you until ${windhoekTime(p.expiresAt)}.`,
    "",
    `Order reference: ${ref}`,
    `Watch: ${p.watchName}`,
    `Link: ${p.watchUrl}`,
    `Price: ${nad(p.amount)}`,
    ...(p.deposit !== null
      ? [
          `Deposit due now (${p.depositPercent}%): ${nad(p.deposit)}`,
          `Balance due before collection or delivery: ${nad(p.amount - p.deposit)}`,
        ]
      : [`Amount due: ${nad(p.amount)}`]),
    "",
    "HOW TO PAY (EFT)",
    ...(hasBank
      ? [
          `Bank: ${p.bank.bankName}`,
          `Account name: ${p.bank.accountName}`,
          `Account number: ${p.bank.accountNumber}`,
          ...(p.bank.branchCode ? [`Branch code: ${p.bank.branchCode}`] : []),
          ...(p.bank.swiftCode ? [`SWIFT: ${p.bank.swiftCode}`] : []),
        ]
      : ["We will send you our bank details shortly."]),
    `Payment reference: ${ref}`,
    `Amount to pay: ${nad(due)}`,
    "",
    `If payment has not cleared by ${windhoekTime(p.expiresAt)}, the reservation lapses and the watch goes back on sale.`,
    "The watch becomes yours once the payment has cleared in our account. Sending proof of payment does not complete the sale; we confirm by email when the funds have cleared.",
    "",
    `Buyer terms: ${p.termsUrl}`,
    "",
    `Questions? Reply to this email, write to ${p.storeEmail} or call ${p.storePhone}.`,
    p.storeName,
  ];
  return { subject: `Pro-forma invoice ${ref}: ${p.watchName}`, text: lines.join("\n") };
}
