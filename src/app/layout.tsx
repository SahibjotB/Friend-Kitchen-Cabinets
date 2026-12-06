import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import { company, fullAddress } from "@/data/company";
import { services } from "@/data/services";
import Header from "@/components/ui/Header";
import MobileCtaBar from "@/components/ui/MobileCtaBar";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  axes: ["opsz"],
});

export const metadata: Metadata = {
  metadataBase: new URL(company.url),
  title: {
    default: "Friend Kitchen Cabinets | Custom Kitchens, Vanities & Closets in the GTA",
    template: "%s | Friend Kitchen Cabinets",
  },
  description:
    "Custom kitchen cabinets, washroom vanities, closets and home organizers, designed in 3D and built in our Brampton shop. Serving families across the GTA. Free quotes.",
  openGraph: {
    type: "website",
    locale: "en_CA",
    siteName: company.name,
    images: [{ url: "/images/brand/og-image.jpg", width: 1200, height: 630, alt: company.name }],
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
  formatDetection: { telephone: true, address: true },
  keywords: ["custom kitchen cabinets Brampton", "kitchen cabinets GTA", "bathroom vanities Brampton", "custom closets Brampton", "cabinet maker Mississauga", "kitchen renovation Brampton"],
  // Google Search Console: paste the HTML-tag token into GOOGLE_SITE_VERIFICATION in Vercel
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
};

export const viewport: Viewport = {
  themeColor: "#22262a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const baseJsonLd = {
  "@context": "https://schema.org",
  "@type": ["HomeAndConstructionBusiness", "LocalBusiness"],
  "@id": `${company.url}/#business`,
  name: company.name,
  alternateName: ["Friends Kitchen Cabinets", "Friend Kitchen Cabinets Inc."],
  logo: `${company.url}/icon.svg`,
  priceRange: "$$",
  hasMap: company.mapsUrl,
  sameAs: [company.social.instagram, company.social.facebook, process.env.GOOGLE_MAPS_URL].filter(Boolean),
  url: company.url,
  telephone: "+1-289-505-2828",
  email: company.email,
  image: `${company.url}/images/brand/og-image.jpg`,
  address: {
    "@type": "PostalAddress",
    streetAddress: company.address.street,
    addressLocality: company.address.city,
    addressRegion: company.address.region,
    postalCode: company.address.postalCode,
    addressCountry: company.address.country,
  },
  areaServed: company.serviceArea.map((c) => ({ "@type": "City", name: `${c}, ON` })),
  makesOffer: services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.title } })),
  description: `Custom kitchen cabinets, washroom vanities, closets and home organizers, designed in 3D and built in our shop at ${fullAddress}. Serving Brampton, Mississauga, Toronto and the GTA.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  // No aggregateRating here: Google ignores (and can penalise) star markup a business puts on its own site.
  // The stars in search come from the Google Business Profile itself.
  const jsonLd = baseJsonLd;
  return (
    <html lang="en-CA" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-charcoal focus:px-4 focus:py-2 focus:text-linen"
        >
          Skip to content
        </a>
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <MobileCtaBar />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
    </html>
  );
}
