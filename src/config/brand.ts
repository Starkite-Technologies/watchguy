export const brand = {
  logoUrl: "",
  logoDarkUrl: "",
  name: "Luxury Time Namibia",
  shortName: "Luxury Time",
  descriptor: "NAMIBIA",
  tagline: "Pre-owned luxury watches, checked and listed in Windhoek.",
  location: "Windhoek, Namibia",
  // Shown in the header area, footer and contact page.
  address: "Windhoek, by appointment",
  domain: "luxurytimenamibia.com",
  email: "reception@luxurytimenamibia.com",
  phone: "+264 81 249 2739",
  // International format, digits only. NEXT_PUBLIC_WHATSAPP_NUMBER overrides it.
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "264812492739",
  instagram:
    process.env.NEXT_PUBLIC_INSTAGRAM_URL ||
    "https://www.instagram.com/the_watch_guy_nam/",
  instagramHandle: "@the_watch_guy_nam",
  facebook:
    process.env.NEXT_PUBLIC_FACEBOOK_URL ||
    "https://www.facebook.com/LuxurytimeNamibia",
  heroImage: "/images/hero.webp",
  currency: "NAD",
} as const;
