import { FooterView } from "./site-chrome";
import { brandsInStock } from "@/lib/public-catalogue";

/** Footer with the "Brands in stock" bar, read from live listings. */
export async function Footer() {
  const brands = await brandsInStock().catch(() => []);
  return <FooterView brands={brands} />;
}
