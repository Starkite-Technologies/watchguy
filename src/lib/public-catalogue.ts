import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { getWatches, watchDto, demoEnabled } from "./catalogue";
import { filterWatches, type Filters } from "./demo";

export type BrandCount = { brand: string; count: number };
export const PAGE_SIZE = 24;

/**
 * Published listings (demo rows only when demo mode is on). Sold watches are
 * shown only when asked for ("Show sold").
 */
const visibleWhere = (withSold = false): Prisma.WatchWhereInput => ({
  published: true,
  ...(process.env.NODE_ENV === "production" && process.env.DEMO_MODE !== "true"
    ? { isDemo: false }
    : {}),
  availability: {
    in: withSold ? ["AVAILABLE", "RESERVED", "SOLD"] : ["AVAILABLE", "RESERVED"],
  },
});

function countBrands(brands: string[]): BrandCount[] {
  const counts = new Map<string, number>();
  for (const b of brands) counts.set(b, (counts.get(b) || 0) + 1);
  return [...counts]
    .map(([brand, count]) => ({ brand, count }))
    .sort((a, b) => a.brand.localeCompare(b.brand));
}

export async function publicPage(
  filters: Filters = {},
  page = 1,
  size = PAGE_SIZE,
) {
  if (demoEnabled()) {
    const rows = await getWatches(),
      filtered = filterWatches(rows, filters);
    const brandCounts = countBrands(filterWatches(rows).map((w) => w.brand));
    return {
      watches: filtered.slice((page - 1) * size, page * size),
      total: filtered.length,
      brands: brandCounts.map((b) => b.brand),
      brandCounts,
      page,
    };
  }
  const where: Prisma.WatchWhereInput = visibleWhere(
    filters.availability === "WITH_SOLD",
  );
  if (filters.search)
    where.OR = ["brand", "model", "reference"].map((key) => ({
      [key]: { contains: filters.search, mode: "insensitive" },
    }));
  if (filters.brand && filters.brand !== "All brands")
    where.brand = filters.brand;
  if (filters.condition && filters.condition !== "All conditions")
    where.condition = filters.condition;
  if (
    filters.availability === "AVAILABLE" ||
    filters.availability === "RESERVED"
  )
    where.availability = filters.availability;
  if (filters.boxPapers) {
    where.box = true;
    where.papers = true;
  }
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined)
    where.price = {
      gte: filters.minPrice?.toString(),
      lte: filters.maxPrice?.toString(),
    };
  const orderBy: Prisma.WatchOrderByWithRelationInput[] =
    filters.sort === "price-low"
      ? [{ price: "asc" }, { id: "asc" }]
      : filters.sort === "price-high"
        ? [{ price: "desc" }, { id: "asc" }]
        : filters.sort === "brand-az"
          ? [{ brand: "asc" }, { model: "asc" }, { id: "asc" }]
          : [{ createdAt: "desc" }, { id: "asc" }];
  // Sold watches go after the ones you can still buy.
  if (filters.availability === "WITH_SOLD")
    orderBy.unshift({ soldAt: { sort: "desc", nulls: "first" } });
  const [rows, total, grouped] = await Promise.all([
    db.watch.findMany({
      where,
      include: {
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
        _count: { select: { images: true } },
      },
      orderBy,
      skip: (page - 1) * size,
      take: size,
    }),
    db.watch.count({ where }),
    db.watch.groupBy({
      by: ["brand"],
      where: visibleWhere(),
      _count: { _all: true },
      orderBy: { brand: "asc" },
    }),
  ]);
  const brandCounts = grouped.map((g) => ({
    brand: g.brand,
    count: g._count._all,
  }));
  return {
    watches: rows.map(watchDto),
    total,
    brands: brandCounts.map((b) => b.brand),
    brandCounts,
    page,
  };
}

/** Other listings from the same brand, for "More from {brand}". */
export async function relatedWatches(brand: string, excludeId: string) {
  if (demoEnabled())
    return (await getWatches())
      .filter((w) => w.brand === brand && w.id !== excludeId)
      .slice(0, 4);
  const rows = await db.watch.findMany({
    where: { ...visibleWhere(), brand, NOT: { id: excludeId } },
    include: {
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      _count: { select: { images: true } },
    },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    take: 4,
  });
  return rows.map(watchDto);
}

/** Newest listings for the homepage "New in" row. */
export async function newIn(count = 8) {
  return (await publicPage({ sort: "newest" }, 1, count)).watches;
}

/** Every brand with a published listing (sold ones too), for brand pages. */
export async function allListedBrands(): Promise<string[]> {
  if (demoEnabled())
    return [...new Set((await getWatches()).map((w) => w.brand))].sort();
  const rows = await db.watch.groupBy({
    by: ["brand"],
    where: visibleWhere(true),
    orderBy: { brand: "asc" },
  });
  return rows.map((r) => r.brand);
}

/** Listings a visitor has saved with the heart, in the order they saved them. */
export async function savedWatches(slugs: string[]) {
  const wanted = slugs.filter((s) => /^[a-z0-9-]{1,120}$/.test(s)).slice(0, 60);
  if (!wanted.length) return [];
  if (demoEnabled())
    return (await getWatches()).filter((w) => wanted.includes(w.slug));
  const rows = await db.watch.findMany({
    where: { ...visibleWhere(true), slug: { in: wanted } },
    include: {
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      _count: { select: { images: true } },
    },
  });
  const order = new Map(wanted.map((s, i) => [s, i]));
  return rows
    .sort((a, b) => (order.get(b.slug) ?? 0) - (order.get(a.slug) ?? 0))
    .map(watchDto);
}

/** Brands with at least one watch you can buy or reserve now, for the footer. */
export async function brandsInStock(): Promise<string[]> {
  if (demoEnabled())
    return [...new Set((await getWatches()).filter((w) => w.availability !== "SOLD").map((w) => w.brand))].sort();
  const rows = await db.watch.groupBy({
    by: ["brand"],
    where: visibleWhere(),
    orderBy: { brand: "asc" },
  });
  return rows.map((r) => r.brand);
}
