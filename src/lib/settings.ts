import "server-only";
import { db, databaseConfigured } from "./db";
import { z } from "zod";

/**
 * Shop settings the owner edits in admin. Stored in the SiteContent table
 * under id "settings". Bank details are shown on pro-forma invoices.
 */
export const settingsSchema = z.object({
  reservationHours: z.coerce.number().int().min(1).max(720),
  bankName: z.string().trim().max(80),
  accountName: z.string().trim().max(120),
  accountNumber: z.string().trim().max(40),
  branchCode: z.string().trim().max(20),
  swiftCode: z.string().trim().max(20),
  // Shown on every watch page when filled in. Empty hides the line.
  warrantyText: z.string().trim().max(200),
  // The Buyer Terms page. "## Heading" lines start a section. Empty shows
  // the built-in summary of how reservations work.
  buyerTerms: z.string().trim().max(20000),
});
export type ShopSettings = z.infer<typeof settingsSchema>;

export const defaultSettings: ShopSettings = {
  reservationHours: 48,
  bankName: "",
  accountName: "",
  accountNumber: "",
  branchCode: "",
  swiftCode: "",
  warrantyText: "",
  buyerTerms: "",
};

export async function getSettings(): Promise<ShopSettings> {
  if (!databaseConfigured()) return defaultSettings;
  const row = await db.siteContent.findUnique({ where: { id: "settings" } });
  const parsed = settingsSchema
    .partial()
    .safeParse((row?.content as object) || {});
  return { ...defaultSettings, ...(parsed.success ? parsed.data : {}) };
}

export const bankReady = (s: ShopSettings) =>
  !!(s.bankName && s.accountName && s.accountNumber);
