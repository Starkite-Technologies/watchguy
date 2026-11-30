import type { MetadataRoute } from "next";
import { db, databaseConfigured } from "@/lib/db";
import { brandPath } from "@/lib/brands";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (process.env.DEMO_MODE === "true" || !databaseConfigured()) return [];
  const base = process.env.APP_ORIGIN!;
  const rows = await db.watch.findMany({
    where: {
      published: true,
      isDemo: false,
      availability: { in: ["AVAILABLE", "RESERVED", "SOLD"] },
    },
    select: { slug: true, updatedAt: true, brand: true },
    take: 49000,
  });
  return [
    ...[
      "",
      "/collection",
      "/about",
      "/sell",
      "/source",
      "/authenticate",
      "/buyer-terms",
      "/contact",
      "/privacy",
      "/terms",
    ].map((path) => ({ url: base + path })),
    ...[...new Set(rows.map((r) => r.brand))].map((b) => ({
      url: base + brandPath(b),
    })),
    ...rows.map((row) => ({
      url: base + "/watches/" + row.slug,
      lastModified: row.updatedAt,
    })),
  ];
}
