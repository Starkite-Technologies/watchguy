import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { brand } from "@/config/brand";
// One family for the whole site: Archivo, a free grotesque close to the
// lettering on TAG Heuer's website.
import "@fontsource-variable/archivo/index.css";
import "@fontsource-variable/newsreader/opsz.css";
import "@fontsource-variable/newsreader/opsz-italic.css";
import "./globals.css";
import { themeScript } from "@/components/theme-toggle";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import { NavProgress } from "@/components/nav-progress";
import { LocaleProvider } from "@/components/locale";
import { getLocale } from "@/lib/locale-server";
import { localeOf } from "@/lib/i18n";
import { allListedBrands } from "@/lib/public-catalogue";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4efe4" },
    { media: "(prefers-color-scheme: dark)", color: "#0b3d2e" },
  ],
  colorScheme: "light dark",
};

// Computed per request: on Cloudflare Workers, APP_ORIGIN is only available
// once a request arrives, not when this module is first loaded.
export async function generateMetadata(): Promise<Metadata> {
  const origin = process.env.APP_ORIGIN || "http://localhost:3002";
  const index = process.env.DEMO_MODE !== "true";
  return {
    metadataBase: new URL(origin),
    title: {
      default: brand.name + " — Pre-owned Luxury Watches in Windhoek",
      template: "%s | " + brand.name,
    },
    description:
      "Buy and sell pre-owned luxury watches in Namibia. Browse Rolex, Omega, Tudor, TAG Heuer and more, with photos, condition and prices in N$, or submit your watch for review.",
    applicationName: brand.name,
    robots: { index, follow: index },
    openGraph: {
      siteName: brand.name,
      title: brand.name,
      description: brand.tagline,
      type: "website",
      locale: "en_NA",
      url: origin,
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [locale, brandsInStock] = await Promise.all([
    getLocale(),
    allListedBrands().catch(() => [] as string[]),
  ]);
  return (
    <html lang={localeOf(locale.lang)} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <LocaleProvider value={{ ...locale, brands: brandsInStock }}>
          {children}
          <WhatsAppFloat />
          <Suspense fallback={null}>
            <NavProgress />
          </Suspense>
        </LocaleProvider>
      </body>
    </html>
  );
}
