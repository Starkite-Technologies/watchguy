import { test } from "node:test";
import assert from "node:assert/strict";
import { watchSchema } from "../src/lib/validation";

const base = {
  brand: "Erebus",
  model: "Origin 41",
  reference: null,
  price: 0,
  condition: "Pre-owned",
  year: null,
  diameter: "41 mm",
  movement: "Automatic",
  description: "A purple dive watch.",
  images: ["https://watchguy.luxurytimenamibia.workers.dev/images/stock/erebus-origin-41-purple-1.webp"],
  availability: "AVAILABLE",
  sellerType: "STORE",
  featured: true,
  published: true,
  box: false,
  papers: false,
};

test("a listing priced on request (0) with condition Pre-owned saves", () => {
  const r = watchSchema.safeParse(base);
  assert.ok(r.success, r.success ? "" : r.error.issues[0].message);
});

test("negative or malformed prices are refused", () => {
  assert.equal(watchSchema.safeParse({ ...base, price: -5 }).success, false);
  assert.equal(watchSchema.safeParse({ ...base, price: "12.345" }).success, false);
  assert.ok(watchSchema.safeParse({ ...base, price: "39900" }).success);
});

test("stock photos on the site and studio uploads are accepted, others are not", async () => {
  process.env.APP_ORIGIN = "https://watchguy.luxurytimenamibia.workers.dev";
  process.env.PUBLIC_ASSET_BASE_URL =
    "https://example.supabase.co/storage/v1/object/public/atelier-watches";
  const { validPublicImage } = await import("../src/lib/storage");
  assert.ok(validPublicImage(base.images[0]));
  assert.ok(validPublicImage(process.env.PUBLIC_ASSET_BASE_URL + "/inventory/a.webp"));
  assert.equal(validPublicImage("https://evil.example/images/stock/a.webp"), false);
  assert.equal(
    validPublicImage("https://watchguy.luxurytimenamibia.workers.dev/images/stock/../admin.webp"),
    false,
  );
});
